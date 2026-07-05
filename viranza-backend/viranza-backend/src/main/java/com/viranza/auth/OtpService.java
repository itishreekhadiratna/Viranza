package com.viranza.auth;

import com.viranza.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private final OtpVerificationRepository otpRepository;
    private final JavaMailSender mailSender;

    @Value("${otp.expiration-minutes:10}")
    private int expirationMinutes;

    private static final SecureRandom RANDOM = new SecureRandom();

    @Transactional
    public String generateAndSend(String email, OtpVerification.OtpPurpose purpose) {
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));

        OtpVerification otp = OtpVerification.builder()
                .email(email)
                .code(code)
                .purpose(purpose)
                .expiresAt(Instant.now().plus(expirationMinutes, ChronoUnit.MINUTES))
                .build();
        otpRepository.save(otp);

        sendEmailAsync(email, code, purpose);
        return code; // returned only for test/dev convenience; never expose in prod responses
    }

    @Async
    public void sendEmailAsync(String email, String code, OtpVerification.OtpPurpose purpose) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("VIRANZA — Your Verification Code");
            message.setText(buildEmailBody(code, purpose));
            mailSender.send(message);
        } catch (Exception ex) {
            // Don't fail the request if email sending fails — log and move on.
            log.error("Failed to send OTP email to {}: {}", email, ex.getMessage());
        }
    }

    private String buildEmailBody(String code, OtpVerification.OtpPurpose purpose) {
        String action = switch (purpose) {
            case SIGNUP_VERIFICATION -> "verify your account";
            case PASSWORD_RESET -> "reset your password";
            case LOGIN_2FA -> "complete your login";
        };
        return """
                Welcome to VIRANZA — Wear Confidence.

                Use the code below to %s:

                %s

                This code expires in %d minutes. If you didn't request this, you can safely ignore this email.

                — Team VIRANZA
                """.formatted(action, code, expirationMinutes);
    }

    @Transactional
    public void verify(String email, String code, OtpVerification.OtpPurpose purpose) {
        OtpVerification otp = otpRepository
                .findTopByEmailAndPurposeAndUsedFalseOrderByCreatedAtDesc(email, purpose)
                .orElseThrow(() -> new BadRequestException("No active OTP found. Please request a new one."));

        if (otp.isExpired()) {
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }
        if (!otp.getCode().equals(code)) {
            throw new BadRequestException("Invalid OTP code.");
        }

        otp.setUsed(true);
        otpRepository.save(otp);
    }
}
