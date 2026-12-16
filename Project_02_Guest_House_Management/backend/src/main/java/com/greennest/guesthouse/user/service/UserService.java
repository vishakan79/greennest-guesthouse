package com.greennest.guesthouse.user.service;

import com.greennest.guesthouse.bed.service.BedService;
import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.security.service.TokenService;
import com.greennest.guesthouse.user.dto.UserDto;
import com.greennest.guesthouse.user.dto.UserDtos.UserForm;
import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.user.repository.UserRepository;
import com.greennest.guesthouse.washing.service.WashingService;
import jakarta.validation.constraints.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final TokenService tokens;
    private final BedService beds;
    private final WashingService washing;

    public UserService(UserRepository users, PasswordEncoder encoder, TokenService tokens,
                BedService beds, WashingService washing) {
        this.users = users;
        this.encoder = encoder;
        this.tokens = tokens;
        this.beds = beds;
        this.washing = washing;
    }

    @Transactional(readOnly = true)
    public List<UserDto> list() {
        return users.findAllByOrderByNameAsc().stream().map(UserDto::from).toList();
    }

    public UserDto create(UserForm form) {
        return UserDto.from(users.save(newResident(form, "Set an initial password for the new user.")));
    }

    /** Self sign-up: the account cannot sign in until the admin approves it. */
    public UserDto register(UserForm form) {
        User user = newResident(form, "Choose a password.");
        user.awaitApproval();
        return UserDto.from(users.save(user));
    }

    /** Removes a sign-up that was never approved, so it holds no bed, task or issue. */
    public void reject(Long id) {
        User user = find(id);
        if (!user.isPending()) {
            throw ApiException.badRequest("Only a sign-up waiting for approval can be rejected.");
        }
        users.delete(user);
    }

    private User newResident(UserForm form, String passwordMissing) {
        if (form.password() == null) {
            throw ApiException.badRequest(passwordMissing);
        }
        requireUnique(form, -1L);
        return new User(form.name().trim(), form.employeeId().trim(), form.department().trim(),
                form.email().trim().toLowerCase(), form.mobile(), encoder.encode(form.password()), Role.USER);
    }

    public UserDto update(Long id, UserForm form) {
        User user = find(id);
        requireUnique(form, id);
        user.updateProfile(form.name().trim(), form.employeeId().trim(), form.department().trim(),
                form.email().trim().toLowerCase(), form.mobile());
        if (form.password() != null) {
            user.setPasswordHash(encoder.encode(form.password()));
            tokens.revokeAll(user);
        }
        return UserDto.from(user);
    }

    /** Deactivating signs the user out and frees anything they are holding. */
    public UserDto setActive(Long id, boolean active) {
        User user = find(id);
        if (!active && user.getRole() == Role.ADMIN) {
            throw ApiException.badRequest("The admin account cannot be deactivated.");
        }
        user.setActive(active);
        if (!active) {
            tokens.revokeAll(user);
            beds.vacateFor(user);
            washing.releaseIfHeldBy(user);
        }
        return UserDto.from(user);
    }

    public User find(Long id) {
        return users.findById(id).orElseThrow(() -> ApiException.notFound("User not found."));
    }

    public User findActive(Long id) {
        User user = find(id);
        if (!user.isActive()) {
            throw ApiException.badRequest(user.getName() + " is deactivated.");
        }
        return user;
    }

    private void requireUnique(UserForm form, Long id) {
        if (users.existsByEmailIgnoreCaseAndIdNot(form.email().trim(), id)) {
            throw ApiException.conflict("Another user already has this email.");
        }
        if (users.existsByEmployeeIdIgnoreCaseAndIdNot(form.employeeId().trim(), id)) {
            throw ApiException.conflict("Another user already has this Employee ID.");
        }
    }
}
