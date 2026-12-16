package com.greennest.guesthouse.issue.repository;

import com.greennest.guesthouse.issue.entity.EmailLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmailLogRepository extends JpaRepository<EmailLog, Long> {
    List<EmailLog> findByIssueIdOrderBySentAtDesc(Long issueId);
}
