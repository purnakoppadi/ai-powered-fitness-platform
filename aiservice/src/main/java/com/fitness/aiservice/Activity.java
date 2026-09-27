package com.fitness.aiservice;

import lombok.Data;
import org.springframework.data.annotation.Id;

import java.time.LocalDateTime;
import java.util.Map;



@Data
public class Activity {

    @Id
    private String id;
    private String userId;
    private Integer duration;
    private String type;
    private Integer caloriesBurned;
    private LocalDateTime startTime;


    private Map<String, Object> additionMetrics;


    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
