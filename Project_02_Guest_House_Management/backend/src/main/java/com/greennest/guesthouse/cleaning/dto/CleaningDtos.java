package com.greennest.guesthouse.cleaning.dto;

import com.greennest.guesthouse.cleaning.entity.ChangeRequest;
import com.greennest.guesthouse.cleaning.entity.CleaningStatus;
import com.greennest.guesthouse.cleaning.entity.RequestStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;

public final class CleaningDtos {
    private CleaningDtos() {}

    public record ScheduleForm(@NotNull(message = "Choose a person") Long assigneeId,
                               @NotNull(message = "Choose a cleaning date") LocalDate date) {}

    public record ChangeForm(@NotNull(message = "Choose a new date") LocalDate proposedDate,
                             @NotBlank(message = "Tell us why") @Size(max = 500) String reason) {}

    public record Decision(boolean approve, @Size(max = 500) String remark) {}

    public record TaskDto(Long id, LocalDate weekStart, LocalDate scheduledDate, Long assigneeId,
                          String assigneeName, CleaningStatus status, String photo, String completionNote,
                          String adminRemark, Instant submittedAt, Instant completedAt, boolean overdue,
                          RequestDto pendingRequest) {}

    public record RequestDto(Long id, Long taskId, String requestedBy, LocalDate fromDate,
                             LocalDate proposedDate, String reason, RequestStatus status, Instant createdAt) {
        public static RequestDto from(ChangeRequest r) {
            return new RequestDto(r.getId(), r.getTask().getId(), r.getRequestedBy().getName(), r.getFromDate(),
                    r.getProposedDate(), r.getReason(), r.getStatus(), r.getCreatedAt());
        }
    }
}
