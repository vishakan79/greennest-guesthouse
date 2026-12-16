package com.greennest.guesthouse.security.dto;

import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.dto.UserDto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(@NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
                        @NotBlank(message = "Password is required") String password,
                        Role portal) {}

    public record LoginResponse(String token, UserDto user) {}
}
