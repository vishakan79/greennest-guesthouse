package com.greennest.guesthouse.cleaning.service;

import com.greennest.guesthouse.cleaning.dto.CleaningDtos.ScheduleForm;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.ChangeForm;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.Decision;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.TaskDto;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.RequestDto;
import com.greennest.guesthouse.cleaning.entity.ChangeRequest;
import com.greennest.guesthouse.cleaning.entity.CleaningStatus;
import com.greennest.guesthouse.cleaning.entity.CleaningTask;
import com.greennest.guesthouse.cleaning.entity.RequestStatus;
import com.greennest.guesthouse.cleaning.repository.ChangeRequestRepository;
import com.greennest.guesthouse.cleaning.repository.CleaningTaskRepository;
import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.files.service.FileStorage;
import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.user.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class CleaningService {
    private final CleaningTaskRepository tasks;
    private final ChangeRequestRepository requests;
    private final UserService users;
    private final FileStorage files;
    private final Clock clock;

    public CleaningService(CleaningTaskRepository tasks, ChangeRequestRepository requests, UserService users,
                    FileStorage files, Clock clock) {
        this.tasks = tasks;
        this.requests = requests;
        this.users = users;
        this.files = files;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<TaskDto> list() {
        return tasks.findAllByOrderByScheduledDateDesc().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<RequestDto> requests() {
        return requests.findAllByOrderByCreatedAtDesc().stream().map(RequestDto::from).toList();
    }

    public TaskDto create(ScheduleForm form) {
        requireNotPast(form.date());
        requireFreeWeek(form.date(), -1L);
        return toDto(tasks.save(new CleaningTask(form.date(), users.findActive(form.assigneeId()))));
    }

    /** Admin reassignment and/or rescheduling. */
    public TaskDto update(Long id, ScheduleForm form) {
        CleaningTask task = find(id);
        requireOpen(task);
        if (!form.date().equals(task.getScheduledDate())) {
            requireNotPast(form.date());
            requireFreeWeek(form.date(), id);
            task.moveTo(form.date());
            closePendingRequests(task);
        }
        if (!form.assigneeId().equals(task.getAssignee().getId())) {
            task.reassign(users.findActive(form.assigneeId()));
            closePendingRequests(task);
        }
        return toDto(task);
    }

    public TaskDto start(Long id, User user) {
        CleaningTask task = find(id);
        requireAssignee(task, user);
        if (task.getStatus() != CleaningStatus.SCHEDULED) {
            throw ApiException.conflict("This task has already been started.");
        }
        if (today().isBefore(task.getWeekStart())) {
            throw ApiException.badRequest("You can start this task from " + task.getWeekStart() + ".");
        }
        task.start();
        return toDto(task);
    }

    public TaskDto submit(Long id, User user, MultipartFile photo, String note) {
        CleaningTask task = find(id);
        requireAssignee(task, user);
        if (task.getStatus() != CleaningStatus.IN_PROGRESS) {
            throw ApiException.conflict("Start the task before submitting it.");
        }
        if (note != null && note.length() > 500) {
            throw ApiException.badRequest("Note must be 500 characters or fewer.");
        }
        task.submit(files.save(photo), note, clock.instant());
        return toDto(task);
    }

    public TaskDto verify(Long id, Decision decision) {
        CleaningTask task = find(id);
        if (task.getStatus() != CleaningStatus.PENDING_VERIFICATION) {
            throw ApiException.conflict("This task is not waiting for verification.");
        }
        if (decision.approve()) {
            task.approve(clock.instant());
        } else if (decision.remark() == null || decision.remark().isBlank()) {
            throw ApiException.badRequest("Add a remark so the person knows what to redo.");
        } else {
            task.sendBack(decision.remark().trim());
        }
        return toDto(task);
    }

    /** The assignee asks to clean earlier, on a day before the scheduled date in the same week or before it. */
    public RequestDto requestChange(Long id, User user, ChangeForm form) {
        CleaningTask task = find(id);
        requireAssignee(task, user);
        if (task.getStatus() != CleaningStatus.SCHEDULED) {
            throw ApiException.conflict("Only a task that has not started can be rescheduled.");
        }
        if (!requests.findByTaskAndStatus(task, RequestStatus.PENDING).isEmpty()) {
            throw ApiException.conflict("You already have a request waiting for the admin.");
        }
        LocalDate proposed = form.proposedDate();
        requireNotPast(proposed);
        if (!proposed.isBefore(task.getScheduledDate())) {
            throw ApiException.badRequest("Pick a day earlier than " + task.getScheduledDate() + ".");
        }
        requireFreeWeek(proposed, id);
        return RequestDto.from(requests.save(
                new ChangeRequest(task, user, proposed, form.reason().trim(), clock.instant())));
    }

    public RequestDto decide(Long requestId, Decision decision) {
        ChangeRequest request = requests.findById(requestId)
                .orElseThrow(() -> ApiException.notFound("Request not found."));
        if (request.getStatus() != RequestStatus.PENDING) {
            throw ApiException.conflict("This request has already been decided.");
        }
        if (decision.approve()) {
            requireOpen(request.getTask());
            requireNotPast(request.getProposedDate());
            requireFreeWeek(request.getProposedDate(), request.getTask().getId());
            request.getTask().moveTo(request.getProposedDate());
        }
        request.decide(decision.approve());
        return RequestDto.from(request);
    }

    private TaskDto toDto(CleaningTask t) {
        RequestDto pending = requests.findByTaskAndStatus(t, RequestStatus.PENDING).stream()
                .findFirst().map(RequestDto::from).orElse(null);
        boolean overdue = t.getScheduledDate().isBefore(today())
                && (t.getStatus() == CleaningStatus.SCHEDULED || t.getStatus() == CleaningStatus.IN_PROGRESS);
        return new TaskDto(t.getId(), t.getWeekStart(), t.getScheduledDate(), t.getAssignee().getId(),
                t.getAssignee().getName(), t.getStatus(), t.getPhoto(), t.getCompletionNote(),
                t.getAdminRemark(), t.getSubmittedAt(), t.getCompletedAt(), overdue, pending);
    }

    private void closePendingRequests(CleaningTask task) {
        requests.findByTaskAndStatus(task, RequestStatus.PENDING).forEach(r -> r.decide(false));
    }

    private CleaningTask find(Long id) {
        return tasks.findById(id).orElseThrow(() -> ApiException.notFound("Cleaning task not found."));
    }

    private LocalDate today() { return LocalDate.now(clock); }

    private void requireNotPast(LocalDate date) {
        if (date.isBefore(today())) {
            throw ApiException.badRequest("The cleaning date cannot be in the past.");
        }
    }

    private void requireFreeWeek(LocalDate date, Long taskId) {
        if (tasks.existsByWeekStartAndIdNot(CleaningTask.weekOf(date), taskId)) {
            throw ApiException.conflict("A cleaning is already scheduled for that week.");
        }
    }

    private void requireOpen(CleaningTask task) {
        if (task.getStatus() == CleaningStatus.COMPLETED
                || task.getStatus() == CleaningStatus.PENDING_VERIFICATION) {
            throw ApiException.conflict("Submitted or completed tasks cannot be changed.");
        }
    }

    private void requireAssignee(CleaningTask task, User user) {
        if (!task.getAssignee().getId().equals(user.getId())) {
            throw ApiException.forbidden("Only " + task.getAssignee().getName() + " can do this.");
        }
    }
}
