package com.greennest.guesthouse.security.service;

import com.greennest.guesthouse.security.entity.AuthToken;
import com.greennest.guesthouse.security.repository.AuthTokenRepository;
import com.greennest.guesthouse.user.entity.User;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

@Service
public class TokenService {
    private static final Duration LIFETIME = Duration.ofHours(12);
    private final SecureRandom random = new SecureRandom();
    private final AuthTokenRepository tokens;
    private final Clock clock;

    public TokenService(AuthTokenRepository tokens, Clock clock) {
        this.tokens = tokens;
        this.clock = clock;
    }

    public String issue(User user) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokens.save(new AuthToken(hash(token), user, clock.instant().plus(LIFETIME)));
        return token;
    }

    public Optional<User> resolve(String token) {
        return tokens.findByTokenHash(hash(token))
                .filter(t -> t.getExpiresAt().isAfter(clock.instant()))
                .map(AuthToken::getUser)
                .filter(User::isActive);
    }

    public void revoke(String token) { tokens.deleteById(hash(token)); }

    public void revokeAll(User user) { tokens.deleteByUser(user); }

    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
