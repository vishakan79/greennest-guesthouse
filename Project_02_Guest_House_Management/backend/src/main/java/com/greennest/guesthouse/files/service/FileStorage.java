package com.greennest.guesthouse.files.service;

import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.files.entity.StoredFile;
import com.greennest.guesthouse.files.repository.StoredFileRepository;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.UUID;

@Service
public class FileStorage {
    private final StoredFileRepository files;

    public FileStorage(StoredFileRepository files) { this.files = files; }

    /** Stores an image under a random name. The type is decided by the file's bytes, not its name. */
    public String save(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("Choose a photo to upload.");
        }
        try {
            byte[] bytes = file.getBytes();
            String name = UUID.randomUUID() + "." + extension(bytes);
            files.save(new StoredFile(name, bytes));
            return name;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public Resource load(String name) {
        byte[] content = files.findById(name)
                .orElseThrow(() -> ApiException.notFound("Photo not found."))
                .getContent();
        return new ByteArrayResource(content) {
            @Override
            public String getFilename() { return name; }
        };
    }

    private static String extension(byte[] b) {
        if (b.length > 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8) return "jpg";
        if (b.length > 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return "png";
        if (b.length > 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return "webp";
        throw ApiException.badRequest("Only JPG, PNG or WEBP photos are allowed.");
    }
}
