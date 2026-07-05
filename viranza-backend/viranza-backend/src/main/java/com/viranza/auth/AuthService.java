package com.viranza.auth;

import com.viranza.config.JwtTokenProvider;
import com.viranza.exception.BadRequestException;
import com.viranza.exception.DuplicateResourceException;
import com.viranza.exception.UnauthorizedException;
import com.viranza.user.Role;
import com.viranza.user.User;
import com.viranza.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static com.viranza.auth.AuthDtos.*;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final OtpService otpService;
    private final GoogleTokenVerifier googleTokenVerifier;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = User.builder()
                .fullName(request.fullName())
                .email(request.email().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .phone(request.phone())
                .role(Role.CUSTOMER)
                .verified(false)
                .build();

        user = userRepository.save(user);

        // Fire off a verification OTP — user must verify before full access (enforced at service level if desired)
        otpService.generateAndSend(user.getEmail(), OtpVerification.OtpPurpose.SIGNUP_VERIFICATION);

        return issueTokens(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (user.isOAuthUser()) {
            throw new BadRequestException("This account uses Google Sign-In. Please continue with Google.");
        }

        if (!user.isActive()) {
            throw new UnauthorizedException("This account has been deactivated. Contact support.");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse googleLogin(GoogleLoginRequest request) {
        GoogleTokenVerifier.GoogleUserInfo info = googleTokenVerifier.verify(request.idToken());

        User user = userRepository.findByGoogleId(info.googleId())
                .or(() -> userRepository.findByEmail(info.email()))
                .map(existing -> {
                    if (existing.getGoogleId() == null) {
                        existing.setGoogleId(info.googleId());
                    }
                    return existing;
                })
                .orElseGet(() -> User.builder()
                        .fullName(info.name())
                        .email(info.email().toLowerCase())
                        .googleId(info.googleId())
                        .role(Role.CUSTOMER)
                        .verified(true)
                        .build());

        user = userRepository.save(user);
        return issueTokens(user);
    }

    @Transactional
    public void verifyOtp(VerifyOtpRequest request) {
        otpService.verify(request.email(), request.otp(), OtpVerification.OtpPurpose.SIGNUP_VERIFICATION);

        User user = userRepository.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new BadRequestException("User not found"));
        user.setVerified(true);
        userRepository.save(user);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        // Always respond success even if email doesn't exist, to avoid account enumeration
        userRepository.findByEmail(request.email().toLowerCase()).ifPresent(user ->
                otpService.generateAndSend(user.getEmail(), OtpVerification.OtpPurpose.PASSWORD_RESET)
        );
    }

    @Transactional
    public void resetPassword(String email, String otp, String newPassword) {
        otpService.verify(email, otp, OtpVerification.OtpPurpose.PASSWORD_RESET);

        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new BadRequestException("User not found"));
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse refresh(RefreshTokenRequest request) {
        if (!jwtTokenProvider.isValid(request.refreshToken())) {
            throw new UnauthorizedException("Invalid or expired refresh token");
        }
        String email = jwtTokenProvider.getEmail(request.refreshToken());
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        return issueTokens(user);
    }

    private AuthResponse issueTokens(User user) {
        List<String> roles = List.of("ROLE_" + user.getRole().name());
        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getEmail(), roles);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId(), user.getEmail());
        return AuthResponse.of(accessToken, refreshToken, user);
    }
}
