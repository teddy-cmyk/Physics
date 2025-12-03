/**
 * YouTube Video Handler
 * Manages YouTube URL conversion, validation, and error handling
 */

class YouTubeHandler {
    /**
     * Extract video ID from any YouTube URL format
     * Handles: youtube.com/watch?v=, youtu.be/, youtube.com/embed/, youtube.com/v/
     */
    static extractVideoId(url) {
        if (!url) return null;

        try {
            // Normalize mobile host variants
            url = url.trim();
            url = url.replace('m.youtube.com', 'youtube.com');
            url = url.replace('www.youtube.com/', 'youtube.com/');
            // If it's already an embed URL, extract the ID
            if (url.includes('/embed/')) {
                const parts = url.split('/embed/');
                if (parts.length > 1) {
                    return parts[1].split('?')[0].split('&')[0];
                }
            }

            // Handle Shorts URLs (/shorts/VIDEOID)
            if (url.includes('/shorts/')) {
                const parts = url.split('/shorts/');
                if (parts.length > 1) {
                    return parts[1].split('?')[0].split('&')[0];
                }
            }

            // Handle youtu.be short links
            if (url.includes('youtu.be/')) {
                const parts = url.split('youtu.be/');
                if (parts.length > 1) {
                    return parts[1].split('?')[0].split('&')[0];
                }
            }

            // Handle youtube.com/v/ format
            if (url.includes('/v/')) {
                const parts = url.split('/v/');
                if (parts.length > 1) {
                    return parts[1].split('?')[0].split('&')[0];
                }
            }

            // Handle youtube.com/watch?v= format
            if (url.includes('watch?v=')) {
                const urlParams = new URLSearchParams(url.split('?')[1]);
                const videoId = urlParams.get('v');
                if (videoId) return videoId;
            }

            // Handle URLs that include v= but with additional params (safe regex)
            const vMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
            if (vMatch && vMatch[1]) return vMatch[1];

            // Handle youtube.com/watch?v= with other params
            if (url.includes('youtube.com') && url.includes('v=')) {
                const match = url.match(/v=([a-zA-Z0-9_-]{11})/);
                if (match && match[1]) return match[1];
            }

            // Last resort - look for 11-character video ID pattern
            const match = url.match(/([a-zA-Z0-9_-]{11})/);
            if (match) return match[0];

            return null;
        } catch (error) {
            console.error('Error extracting video ID:', error);
            return null;
        }
    }

    /**
     * Convert any YouTube URL to embed format
     * Returns the proper embed URL
     */
    static getEmbedUrl(url) {
        const videoId = this.extractVideoId(url);
        
        if (!videoId) {
            console.warn('Could not extract video ID from URL:', url);
            return null;
        }

        // Return proper embed URL
        return `https://www.youtube.com/embed/${videoId}`;
    }

    /**
     * Get watch URL (for opening in YouTube)
     */
    static getWatchUrl(url) {
        const videoId = this.extractVideoId(url);
        
        if (!videoId) {
            return null;
        }

        return `https://www.youtube.com/watch?v=${videoId}`;
    }

    /**
     * Validate if URL is a valid YouTube URL
     */
    static isValidYouTubeUrl(url) {
        if (!url) return false;
        
        return url.includes('youtube.com') || 
               url.includes('youtu.be') || 
               url.includes('youtube.com/embed/');
    }

    /**
     * Create a video iframe element with error handling
     */
    static createVideoIframe(url, width = '100%', height = '400', className = '') {
        const embedUrl = this.getEmbedUrl(url);
        
        if (!embedUrl) {
            // Return error message
            const errorDiv = document.createElement('div');
            errorDiv.className = 'video-error-container ' + className;
            errorDiv.innerHTML = `
                <div class="video-error-message">
                    <p>⚠️ Unable to load video</p>
                    <p>The video URL could not be processed.</p>
                </div>
            `;
            return errorDiv;
        }

        const iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.width = width;
        iframe.height = height;
        iframe.className = 'video-iframe ' + className;
        iframe.frameborder = '0';
        iframe.allowfullscreen = true;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';

        // Handle embed restriction errors
        iframe.addEventListener('load', () => {
            console.log('Video loaded successfully:', embedUrl);
        });

        iframe.addEventListener('error', () => {
            console.error('Error loading video:', embedUrl);
            // Show fallback message
            const container = iframe.parentElement;
            if (container) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'video-error-container';
                errorDiv.innerHTML = `
                    <div class="video-error-message">
                        <p>📹 This video cannot play on this website</p>
                        <p>The video uploader has disabled embedding. Click below to watch it on YouTube.</p>
                        <a href="${this.getWatchUrl(url)}" target="_blank" class="youtube-fallback-link">Watch on YouTube →</a>
                    </div>
                `;
                container.replaceChild(errorDiv, iframe);
            }
        });

        return iframe;
    }

    /**
     * Check whether a given YouTube video ID is embeddable and exists.
     * Uses YouTube oEmbed endpoint to validate embeddability.
     * Returns a Promise<boolean>.
     */
    static async checkEmbeddable(videoId, timeoutMs = 5000) {
        if (!videoId) return false;

        const url = `https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=' + videoId)}&format=json`;

        try {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), timeoutMs);

            const resp = await fetch(url, { signal: controller.signal });
            clearTimeout(id);

            // oEmbed returns 200 for public embeddable videos
            if (resp.ok) return true;
            return false;
        } catch (err) {
            // Network errors or aborted fetch - assume not embeddable
            console.warn('oEmbed check failed for', videoId, err);
            return false;
        }
    }

    /**
     * Create a complete video section with iframe and YouTube button
     */
    static createVideoSection(url, includeButton = true) {
        const container = document.createElement('div');
        container.className = 'video-section-wrapper';

        // Create iframe or error container
        const iframe = this.createVideoIframe(url, '100%', '400', 'lesson-video-iframe');
        
        const videoContainer = document.createElement('div');
        videoContainer.className = 'video-container-wrapper';
        videoContainer.appendChild(iframe);

        container.appendChild(videoContainer);

        // Add YouTube link button if requested
        if (includeButton) {
            const watchUrl = this.getWatchUrl(url);
            if (watchUrl) {
                const button = document.createElement('a');
                button.href = watchUrl;
                button.target = '_blank';
                button.className = 'youtube-button-link';
                button.innerHTML = '🎥 Watch on YouTube';
                
                const buttonContainer = document.createElement('div');
                buttonContainer.className = 'youtube-button-container';
                buttonContainer.appendChild(button);
                
                container.appendChild(buttonContainer);
            }
        }

        return container;
    }

    /**
     * Validate and fix video URLs in lesson data
     * Converts any format to proper embed URLs
     */
    static validateAndFixLessonVideos(lessons) {
        if (!Array.isArray(lessons)) return lessons;

        return lessons.map(lesson => {
            if (lesson.videoUrl) {
                const isValid = this.isValidYouTubeUrl(lesson.videoUrl);

                if (isValid) {
                    // Normalize to watch URL (store canonical watch URL with VIDEO_ID only)
                    const watchUrl = this.getWatchUrl(lesson.videoUrl);
                    if (watchUrl) {
                        lesson.videoUrl = watchUrl;
                    }
                } else {
                    console.warn(`Invalid YouTube URL for lesson "${lesson.title}":`, lesson.videoUrl);
                }
            }
            
            return lesson;
        });
    }

    /**
     * Create responsive video wrapper
     */
    static createResponsiveVideoWrapper(url, maxWidth = '100%') {
        const wrapper = document.createElement('div');
        wrapper.className = 'responsive-video-wrapper';
        wrapper.style.maxWidth = maxWidth;

        const container = document.createElement('div');
        container.className = 'responsive-video-container';

        const iframe = this.createVideoIframe(url, '100%', '100%', 'responsive-video-iframe');
        container.appendChild(iframe);

        wrapper.appendChild(container);
        return wrapper;
    }

    /**
     * Create a lightweight video thumbnail with play button
     */
    static createVideoThumbnail(url, title = '') {
        const videoId = this.extractVideoId(url);
        
        if (!videoId) {
            const placeholder = document.createElement('div');
            placeholder.className = 'video-thumbnail-placeholder';
            placeholder.innerHTML = '📹 Video not available';
            return placeholder;
        }

        const thumbnail = document.createElement('div');
        thumbnail.className = 'video-thumbnail';
        thumbnail.style.backgroundImage = `url('https://i.ytimg.com/vi/${videoId}/hqdefault.jpg')`;
        
        const playButton = document.createElement('div');
        playButton.className = 'video-thumbnail-play-button';
        playButton.innerHTML = '▶';
        
        thumbnail.appendChild(playButton);
        
        if (title) {
            const titleDiv = document.createElement('div');
            titleDiv.className = 'video-thumbnail-title';
            titleDiv.textContent = title;
            thumbnail.appendChild(titleDiv);
        }

        return thumbnail;
    }
}
