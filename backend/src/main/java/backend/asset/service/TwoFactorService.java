package backend.asset.service;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class TwoFactorService {
    private static final int CODE_LENGTH = 6;
    private static final SecureRandom random = new SecureRandom();

    public String generateCode() {
        StringBuilder code = new StringBuilder();
        for (int i = 0; i < CODE_LENGTH; i++) {
            code.append(random.nextInt(10));
        }
        return code.toString();
    }

    public boolean validateCode(String storedCode, String providedCode) {
        return storedCode != null && storedCode.equals(providedCode);
    }
}
