package com.greennest.guesthouse.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class UserDtos {
    private UserDtos() {}

    public record UserForm(
            @NotBlank(message = "Name is required") String name,
            @NotBlank(message = "Employee ID is required") String employeeId,
            @NotBlank(message = "Department is required") String department,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @NotBlank(message = "Mobile number is required")
            @Pattern(regexp = "[6-9]\\d{9}", message = "Enter a 10-digit mobile number") String mobile,
            @Size(min = 6, max = 60, message = "Password must be at least 6 characters") String password) {}

    public record ActiveRequest(boolean active) {}
}
