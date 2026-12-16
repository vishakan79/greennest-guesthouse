package com.greennest.guesthouse.user.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "app_user")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String name;
    @Column(nullable = false, unique = true) private String employeeId;
    private String department;
    @Column(nullable = false, unique = true) private String email;
    private String mobile;
    @Column(nullable = false) private String passwordHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Role role = Role.USER;
    private boolean active = true;
    /** Signed up by the resident and not yet approved by the admin. */
    @Column(columnDefinition = "boolean default false not null")
    private boolean pending;

    protected User() {}

    public User(String name, String employeeId, String department, String email, String mobile,
                String passwordHash, Role role) {
        this.name = name;
        this.employeeId = employeeId;
        this.department = department;
        this.email = email;
        this.mobile = mobile;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public void updateProfile(String name, String employeeId, String department, String email, String mobile) {
        this.name = name;
        this.employeeId = employeeId;
        this.department = department;
        this.email = email;
        this.mobile = mobile;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmployeeId() { return employeeId; }
    public String getDepartment() { return department; }
    public String getEmail() { return email; }
    public String getMobile() { return mobile; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String hash) { this.passwordHash = hash; }
    public Role getRole() { return role; }
    public boolean isActive() { return active; }
    public boolean isPending() { return pending; }

    public void setActive(boolean active) {
        this.active = active;
        if (active) this.pending = false;
    }

    public void awaitApproval() {
        this.active = false;
        this.pending = true;
    }
}
