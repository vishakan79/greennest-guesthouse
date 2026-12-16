package com.greennest.guesthouse.cleaning.repository;

import com.greennest.guesthouse.cleaning.entity.CleaningStatus;
import com.greennest.guesthouse.cleaning.entity.CleaningTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CleaningTaskRepository extends JpaRepository<CleaningTask, Long> {
    List<CleaningTask> findAllByOrderByScheduledDateDesc();
    boolean existsByWeekStartAndIdNot(java.time.LocalDate weekStart, Long id);
    long countByStatusNot(CleaningStatus status);
}
