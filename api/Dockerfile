# Etapa 1: compilar con Maven y Java 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package

# Etapa 2: solo el JRE y el jar
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd -r -u 1001 choco4rt
COPY --from=build /app/target/choco4rt-api-1.0.0.jar app.jar
USER choco4rt
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
