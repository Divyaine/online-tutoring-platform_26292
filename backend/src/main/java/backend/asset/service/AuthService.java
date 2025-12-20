package backend.asset.service;

import backend.asset.dto.*;
import backend.asset.entity.Role;
import backend.asset.entity.TutorProfile;
import backend.asset.entity.User;
import backend.asset.repository.RoleRepository;
import backend.asset.repository.TutorProfileRepository;
import backend.asset.repository.UserRepository;
import backend.asset.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final TwoFactorService twoFactorService;
    private final EmailService emailService;

    public AuthService(UserRepository userRepository, RoleRepository roleRepository,
            TutorProfileRepository tutorProfileRepository,
            PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager,
            JwtTokenProvider tokenProvider, TwoFactorService twoFactorService,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.tutorProfileRepository = tutorProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.twoFactorService = twoFactorService;
        this.emailService = emailService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhoneNumber(request.getPhoneNumber());

        // Determine role - default to STUDENT, allow TUTOR, but not ADMIN via registration
        final Role.RoleType finalRoleType;
        if (request.getRole() != null && !request.getRole().isEmpty()) {
            Role.RoleType tempRoleType = Role.RoleType.STUDENT;
            try {
                Role.RoleType requestedRole = Role.RoleType.valueOf(request.getRole().toUpperCase());
                // Only allow STUDENT or TUTOR via self-registration (not ADMIN)
                if (requestedRole == Role.RoleType.STUDENT || requestedRole == Role.RoleType.TUTOR) {
                    tempRoleType = requestedRole;
                }
            } catch (IllegalArgumentException e) {
                // Invalid role, use default STUDENT
            }
            finalRoleType = tempRoleType;
        } else {
            finalRoleType = Role.RoleType.STUDENT;
        }

        Role userRole = roleRepository.findByName(finalRoleType)
                .orElseThrow(() -> new RuntimeException(finalRoleType.name() + " role not found"));
        Set<Role> roles = new HashSet<>();
        roles.add(userRole);
        user.setRoles(roles);

        user = userRepository.save(user);

        // Auto-create TutorProfile for TUTOR role
        if (finalRoleType == Role.RoleType.TUTOR) {
            TutorProfile tutorProfile = new TutorProfile();
            tutorProfile.setUser(user);
            tutorProfile.setSpecialization("Not specified");
            tutorProfile.setBio("New tutor - profile pending update");
            tutorProfileRepository.save(tutorProfile);
        }

        AuthResponse response = new AuthResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setRoles(user.getRoles().stream()
                .map(r -> r.getName().name())
                .collect(Collectors.toList()));
        response.setRequiresTwoFactor(false);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));
        response.setToken(tokenProvider.generateToken(authentication));

        return response;
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        AuthResponse response = new AuthResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setRoles(user.getRoles().stream()
                .map(r -> r.getName().name())
                .collect(Collectors.toList()));

        if (user.getTwoFactorEnabled()) {
            if (request.getTwoFactorCode() == null || request.getTwoFactorCode().isEmpty()) {
                // Generate and send OTP
                String code = twoFactorService.generateCode();
                user.setTwoFactorSecret(code);
                user.setTwoFactorSecretExpiry(LocalDateTime.now().plusMinutes(5)); // 5 minutes expiry
                userRepository.save(user);
                try {
                    emailService.sendTwoFactorCode(user.getEmail(), code);
                    System.out.println("2FA OTP sent successfully to: " + user.getEmail());
                } catch (Exception e) {
                    // Log the error and print code to console as fallback
                    System.out.println("Failed to send 2FA email to " + user.getEmail() + ": " + e.getMessage());
                    e.printStackTrace();
                    System.out.println("2FA Code for " + user.getEmail() + ": " + code);
                }
                response.setRequiresTwoFactor(true);
                return response;
            } else {
                // Validate OTP
                if (user.getTwoFactorSecretExpiry() != null &&
                    user.getTwoFactorSecretExpiry().isBefore(LocalDateTime.now())) {
                    throw new RuntimeException("Two-factor authentication code has expired. Please login again.");
                }
                if (!twoFactorService.validateCode(user.getTwoFactorSecret(), request.getTwoFactorCode())) {
                    throw new RuntimeException("Invalid two-factor authentication code");
                }
                // Clear the OTP after successful validation
                user.setTwoFactorSecret(null);
                user.setTwoFactorSecretExpiry(null);
                userRepository.save(user);
            }
        }

        response.setToken(tokenProvider.generateToken(authentication));
        response.setRequiresTwoFactor(false);
        return response;
    }

    public void requestPasswordReset(PasswordResetRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found with email: " + request.getEmail()));

        String token = UUID.randomUUID().toString();
        user.setResetPasswordToken(token);
        user.setResetPasswordTokenExpiry(LocalDateTime.now().plusHours(24));
        userRepository.save(user);

        emailService.sendPasswordResetEmail(user.getEmail(), token);
    }

    @Transactional
    public void confirmPasswordReset(PasswordResetConfirmRequest request) {
        User user = userRepository.findByResetPasswordToken(request.getToken())
                .orElseThrow(() -> new RuntimeException("Invalid or expired reset token"));

        if (user.getResetPasswordTokenExpiry() == null ||
                user.getResetPasswordTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetPasswordToken(null);
        user.setResetPasswordTokenExpiry(null);
        userRepository.save(user);
    }

    @Transactional
    public void enableTwoFactor(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setTwoFactorEnabled(true);
        userRepository.save(user);
    }

    @Transactional
    public void disableTwoFactor(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setTwoFactorEnabled(false);
        user.setTwoFactorSecret(null);
        user.setTwoFactorSecretExpiry(null);
        userRepository.save(user);
    }

    public boolean getTwoFactorStatus(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getTwoFactorEnabled();
    }
}
