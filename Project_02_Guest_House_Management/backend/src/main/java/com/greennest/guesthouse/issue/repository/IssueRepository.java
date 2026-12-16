package com.greennest.guesthouse.issue.repository;

import com.greennest.guesthouse.issue.entity.Issue;
import com.greennest.guesthouse.issue.entity.IssueStatus;
import com.greennest.guesthouse.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findAllByOrderByCreatedAtDesc();
    List<Issue> findByReporterOrderByCreatedAtDesc(User reporter);
    long countByStatusIn(Collection<IssueStatus> statuses);
}
