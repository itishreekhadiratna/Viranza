package com.viranza.user;

public record UserResponse(
        Long id,
        String email,
        String fullName,
        String phone,
        String role,
        boolean verified
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole().name(),
                user.isVerified()
        );
    }
}
