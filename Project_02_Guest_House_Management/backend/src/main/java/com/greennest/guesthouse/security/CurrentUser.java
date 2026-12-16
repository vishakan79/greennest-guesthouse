package com.greennest.guesthouse.security;

import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.user.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {
    private final UserRepository users;

    public CurrentUser(UserRepository users) { this.users = users; }

    public User get() {
        Object id = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return users.findById((Long) id)
                .orElseThrow(() -> ApiException.forbidden("Account not found."));
    }
}
