package utils

import (
	"context"
	"fmt"
	"io"
	"net/http"

	"cloud.google.com/go/storage"
	"github.com/gin-gonic/gin"
)

const (
	BUCKET_NAME = "cinema-hub-posters"
)

func UploadImageHandler(c *gin.Context) {
	file, header, err := c.Request.FormFile("image")
	if err != nil {
		fmt.Println("❌ Error getting form file:", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to get image", "details": err.Error()})
		return
	}
	fmt.Println("✅ Step: Got image file", header.Filename)

	ctx := context.Background()
	client, err := storage.NewClient(ctx)
	if err != nil {
		fmt.Println("❌ Error creating GCS client:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create GCS client", "details": err.Error()})
		return
	}
	defer client.Close()
	fmt.Println("✅ Step: Created GCS client")

	bucketName := "cinema-hub-posters"
	object := client.Bucket(bucketName).Object(header.Filename)
	wc := object.NewWriter(ctx)
	if _, err = io.Copy(wc, file); err != nil {
		fmt.Println("❌ Error writing to GCS:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to write to GCS", "details": err.Error()})
		return
	}
	fmt.Println("✅ Step: Wrote to GCS")

	if err := wc.Close(); err != nil {
		fmt.Println("❌ Error closing writer:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to close writer", "details": err.Error()})
		return
	}
	fmt.Println("✅ Step: Closed writer")

	if err := object.ACL().Set(ctx, storage.AllUsers, storage.RoleReader); err != nil {
		fmt.Println("❌ Error setting object ACL:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to set object ACL", "details": err.Error()})
		return
	}
	fmt.Println("✅ Step: Set object ACL")

	imageURL := fmt.Sprintf("https://storage.googleapis.com/%s/%s", bucketName, header.Filename)
	fmt.Println("✅ Upload complete:", imageURL)
	c.JSON(http.StatusOK, gin.H{"url": imageURL})
}

func DeleteImageHandler(c *gin.Context) {
	type RequestBody struct {
		Filename string `json:"filename"`
	}

	var reqBody RequestBody
	if err := c.BindJSON(&reqBody); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request", "details": err.Error()})
		return
	}

	ctx := context.Background()
	client, err := storage.NewClient(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create GCS client", "details": err.Error()})
		return
	}
	defer client.Close()

	object := client.Bucket(BUCKET_NAME).Object(reqBody.Filename)
	if err := object.Delete(ctx); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete image", "details": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Image deleted successfully"})
}
