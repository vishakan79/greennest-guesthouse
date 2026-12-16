package com.greennest.guesthouse.user.dto;

import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.entity.User;
public record UserDto(Long id, String name, String employeeId, String department, String email,
                      String mobile, Role role, boolean active, boolean pending) {
    public static UserDto from(User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmployeeId(), u.getDepartment(), u.getEmail(),
                u.getMobile(), u.getRole(), u.isActive(), u.isPending());
    }
}
