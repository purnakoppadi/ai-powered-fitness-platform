# Stage 1: Build the application using Maven
FROM maven:3.9-eclipse-temurin-25 AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Create the lightweight runtime image
FROM eclipse-temurin:25-jre-alpine
WORKDIR /app

# Copy the built JAR from the builder stage
COPY --from=builder /app/target/userservice-0.0.1-SNAPSHOT.jar app.jar

# Expose the UserService port
EXPOSE 8081

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
