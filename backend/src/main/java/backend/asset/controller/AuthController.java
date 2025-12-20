package backend.asset.controller;

import backend.asset.dto.*;
import backend.asset.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/2fa/enable")
    public ResponseEntity<String> enableTwoFactor(Authentication authentication) {
        authService.enableTwoFactor(authentication.getName());
        return ResponseEntity.ok("Two-factor authentication enabled successfully");
    }

    @PostMapping("/2fa/disable")
    public ResponseEntity<String> disableTwoFactor(Authentication authentication) {
        authService.disableTwoFactor(authentication.getName());
        return ResponseEntity.ok("Two-factor authentication disabled successfully");
    }

    @GetMapping("/2fa/status")
    public ResponseEntity<Boolean> getTwoFactorStatus(Authentication authentication) {
        return ResponseEntity.ok(authService.getTwoFactorStatus(authentication.getName()));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/password-reset/request")
    public ResponseEntity<String> requestPasswordReset(@Valid @RequestBody PasswordResetRequest request) {
        authService.requestPasswordReset(request);
        return ResponseEntity.ok("Password reset email sent");
    }

    @PostMapping("/password-reset/confirm")
    public ResponseEntity<String> confirmPasswordReset(@Valid @RequestBody PasswordResetConfirmRequest request) {
        authService.confirmPasswordReset(request);
        return ResponseEntity.ok("Password reset successfully");
    }
}
