package com.greennest.guesthouse.cleaning.repository;

import com.greennest.guesthouse.cleaning.entity.ChangeRequest;
import com.greennest.guesthouse.cleaning.entity.CleaningTask;
import com.greennest.guesthouse.cleaning.entity.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChangeRequestRepository extends JpaRepository<ChangeRequest, Long> {
    List<ChangeRequest> findByTaskAndStatus(CleaningTask task, RequestStatus status);
    List<ChangeRequest> findAllByOrderByCreatedAtDesc();
}
