package com.greennest.guesthouse.user.repository;

import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    boolean existsByEmployeeIdIgnoreCaseAndIdNot(String employeeId, Long id);
    List<User> findAllByOrderByNameAsc();
    long countByRole(Role role);
}
