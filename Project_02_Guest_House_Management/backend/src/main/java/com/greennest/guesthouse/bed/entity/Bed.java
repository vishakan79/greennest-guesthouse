package com.greennest.guesthouse.bed.entity;

import com.greennest.guesthouse.user.entity.User;
import jakarta.persistence.*;

@Entity
public class Bed {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true) private String bedNumber;
    private String room;
    /** A bed is occupied by a registered user, or by a visiting guest recorded by name. */
    @OneToOne private User occupant;
    private String guestName;

    protected Bed() {}

    public Bed(String bedNumber, String room) {
        this.bedNumber = bedNumber;
        this.room = room;
    }

    public void assign(User user) {
        this.occupant = user;
        this.guestName = null;
    }

    public void assignGuest(String name) {
        this.occupant = null;
        this.guestName = name;
    }

    public void vacate() {
        this.occupant = null;
        this.guestName = null;
    }

    public boolean isOccupied() { return occupant != null || guestName != null; }
    public String occupantName() { return occupant != null ? occupant.getName() : guestName; }
    public Long getId() { return id; }
    public String getBedNumber() { return bedNumber; }
    public String getRoom() { return room; }
    public User getOccupant() { return occupant; }
}
