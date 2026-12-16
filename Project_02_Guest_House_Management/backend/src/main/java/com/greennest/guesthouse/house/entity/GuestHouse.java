package com.greennest.guesthouse.house.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.validation.constraints.*;

@Entity
public class GuestHouse {
    @Id private Long id = 1L;
    @NotBlank(message = "Name is required") private String name;
    @NotBlank(message = "Address is required") @Column(length = 500) private String address;
    private String landmark;
    @NotNull(message = "Latitude is required") @DecimalMin("-90") @DecimalMax("90") private Double latitude;
    @NotNull(message = "Longitude is required") @DecimalMin("-180") @DecimalMax("180") private Double longitude;
    @NotBlank(message = "Caretaker name is required") private String caretakerName;
    @NotBlank(message = "Caretaker phone is required") private String caretakerPhone;

    protected GuestHouse() {}

    public GuestHouse(String name, String address, String landmark, double latitude, double longitude,
                      String caretakerName, String caretakerPhone) {
        this.name = name;
        this.address = address;
        this.landmark = landmark;
        this.latitude = latitude;
        this.longitude = longitude;
        this.caretakerName = caretakerName;
        this.caretakerPhone = caretakerPhone;
    }

    public void resetId() { this.id = 1L; }

    public String getName() { return name; }
    public String getAddress() { return address; }
    public String getLandmark() { return landmark; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public String getCaretakerName() { return caretakerName; }
    public String getCaretakerPhone() { return caretakerPhone; }
}
