package email

import (
	"context"
	"crypto/tls"
	"fmt"
	"log/slog"
	"net/smtp"
)

type EmailJob struct {
	To      string
	Subject string
	Body    string
}

var EmailQueue = make(chan EmailJob, 100)

var (
	smtpHost string
	smtpPort string
	smtpUser string
	smtpPass string
	smtpFrom string
)

func StartEmailWorker(ctx context.Context, host, port, user, password, from string) {
	smtpHost = host
	smtpPort = port
	smtpUser = user
	smtpPass = password
	smtpFrom = from

	slog.Info("Starting email worker pool...", slog.String("host", host), slog.String("port", port))

	// Start 3 worker goroutines
	for i := 1; i <= 3; i++ {
		go func(workerID int) {
			slog.Debug("Email worker started", slog.Int("worker_id", workerID))
			for {
				select {
				case <-ctx.Done():
					slog.Debug("Email worker stopping", slog.Int("worker_id", workerID))
					return
				case job := <-EmailQueue:
					slog.Info("Email worker processing job", slog.Int("worker_id", workerID), slog.String("to", job.To))
					if err := sendMail(job.To, job.Subject, job.Body); err != nil {
						slog.Error("Email worker failed to send email", slog.Any("error", err), slog.String("to", job.To))
					} else {
						slog.Info("Email worker sent email successfully", slog.Int("worker_id", workerID), slog.String("to", job.To))
					}
				}
			}
		}(i)
	}
}

func SendEmailAsync(to, subject, body string) {
	select {
	case EmailQueue <- EmailJob{To: to, Subject: subject, Body: body}:
		slog.Debug("Email queued successfully", slog.String("to", to))
	default:
		slog.Warn("Email queue is full, dropping email", slog.String("to", to))
	}
}

func sendMail(to, subject, body string) error {
	if smtpHost == "" || smtpPort == "" {
		slog.Warn("SMTP not configured. Printing email to logs.",
			slog.String("to", to),
			slog.String("subject", subject),
			slog.String("body", body),
		)
		return nil
	}

	mime := "MIME-version: 1.0;\r\nContent-Type: text/html; charset=\"UTF-8\";\r\n\r\n"
	msg := []byte(fmt.Sprintf("To: %s\r\nFrom: %s\r\nSubject: %s\r\n%s%s", to, smtpFrom, subject, mime, body))
	addr := fmt.Sprintf("%s:%s", smtpHost, smtpPort)

	// If port is 465, use SSL/TLS (Implicit TLS)
	if smtpPort == "465" {
		tlsconfig := &tls.Config{
			ServerName: smtpHost,
		}

		conn, err := tls.Dial("tcp", addr, tlsconfig)
		if err != nil {
			return fmt.Errorf("tls dial failed: %w", err)
		}
		defer conn.Close()

		c, err := smtp.NewClient(conn, smtpHost)
		if err != nil {
			return fmt.Errorf("smtp client creation failed: %w", err)
		}
		defer c.Quit()

		if smtpUser != "" {
			auth := smtp.PlainAuth("", smtpUser, smtpPass, smtpHost)
			if err = c.Auth(auth); err != nil {
				return fmt.Errorf("smtp auth failed: %w", err)
			}
		}

		if err = c.Mail(smtpFrom); err != nil {
			return fmt.Errorf("smtp mail command failed: %w", err)
		}

		if err = c.Rcpt(to); err != nil {
			return fmt.Errorf("smtp rcpt command failed: %w", err)
		}

		w, err := c.Data()
		if err != nil {
			return fmt.Errorf("smtp data command failed: %w", err)
		}
		defer w.Close()

		if _, err = w.Write(msg); err != nil {
			return fmt.Errorf("writing body failed: %w", err)
		}
		return nil
	}

	// For other ports (like 587, 25), use standard net/smtp
	var auth smtp.Auth
	if smtpUser != "" {
		auth = smtp.PlainAuth("", smtpUser, smtpPass, smtpHost)
	}

	err := smtp.SendMail(addr, auth, smtpFrom, []string{to}, msg)
	if err != nil {
		return fmt.Errorf("smtp sendmail failed: %w", err)
	}
	return nil
}
