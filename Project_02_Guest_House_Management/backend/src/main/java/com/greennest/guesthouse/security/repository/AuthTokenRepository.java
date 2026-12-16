package com.greennest.guesthouse.security.repository;

import com.greennest.guesthouse.security.entity.AuthToken;
import com.greennest.guesthouse.user.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface AuthTokenRepository extends JpaRepository<AuthToken, String> {
    @EntityGraph(attributePaths = "user")
    Optional<AuthToken> findByTokenHash(String tokenHash);

    @Transactional
    void deleteByUser(User user);
}
