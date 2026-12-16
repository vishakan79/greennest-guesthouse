package com.greennest.guesthouse.washing.repository;

import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.washing.entity.UsageSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsageSessionRepository extends JpaRepository<UsageSession, Long> {
    Optional<UsageSession> findFirstByUserAndEndedAtIsNull(User user);
    List<UsageSession> findTop20ByOrderByStartedAtDesc();
}
