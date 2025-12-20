package backend.asset.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.base-url}")
    private String baseUrl;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String to, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);
        message.setSubject("Password Reset Request");
        message.setText("To reset your password, click the following link:\n\n" +
                baseUrl + "/api/auth/reset-password/confirm?token=" + token + "\n\n" +
                "This link will expire in 24 hours.");
        mailSender.send(message);
    }

    public void sendTwoFactorCode(String to, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);
        message.setSubject("Two-Factor Authentication Code");
        message.setText("Your two-factor authentication code is: " + code + "\n\n" +
                "This code will expire in 5 minutes.");
        mailSender.send(message);
    }
}
