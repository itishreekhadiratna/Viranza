package com.viranza.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            String fullName,

            @NotBlank @Email(message = "A valid email is required")
            String email,

            @NotBlank @Size(min = 8, message = "Password must be at least 8 characters")
            String password,

            @Pattern(regexp = "^[6-9]\\d{9}$", message = "A valid 10-digit Indian phone number is required")
            String phone
    ) {}

    public record LoginRequest(
            @NotBlank @Email
            String email,

            @NotBlank
            String password
    ) {}

    public record GoogleLoginRequest(
            @NotBlank(message = "Google ID token is required")
            String idToken
    ) {}

    public record VerifyOtpRequest(
            @NotBlank @Email
            String email,

            @NotBlank @Pattern(regexp = "^\\d{6}$", message = "OTP must be 6 digits")
            String otp
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank @Email
            String email
    ) {}

    public record ResetPasswordRequest(
            @NotBlank
            String token,

            @NotBlank @Size(min = 8)
            String newPassword
    ) {}

    public record RefreshTokenRequest(
            @NotBlank
            String refreshToken
    ) {}

    public record AuthResponse(
            String accessToken,
            String refreshToken,
            String tokenType,
            com.viranza.user.UserResponse user
    ) {
        public static AuthResponse of(String accessToken, String refreshToken, com.viranza.user.User user) {
            return new AuthResponse(accessToken, refreshToken, "Bearer", com.viranza.user.UserResponse.from(user));
        }
    }
}
