# Build stage
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Copy dependency files and download
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Build the Go application
RUN CGO_ENABLED=0 GOOS=linux go build -o main ./cmd/api

# Run stage
FROM alpine:3.19

WORKDIR /app

# Copy pre-built binary
COPY --from=builder /app/main .

EXPOSE 8080

CMD ["./main"]
