export const CONFIG = {
    region: 'ap-south-1',
    bucketName: 'goldscrapperbucket',
    
    // Cognito User Pool Configuration
    userPoolId: 'ap-south-1_ZTMBr1gLE',
    userPoolClientId: '6b3h71aec9qfpdiqiq83bnhaa1',
    identityPoolId: 'ap-south-1:d6bba79a-fe96-4866-9c7f-7a96b0e36711',
    
    maxFileSize: 10 * 1024 * 1024, // 10MB limit
    allowedTypes: [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/svg+xml', 'image/webp',
        'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm', 'video/mkv',
        'audio/mp3', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/ogg', 'audio/m4a',
        'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain', 'application/rtf', 'text/csv',
        'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed', 'application/x-tar', 'application/gzip',
        'text/javascript', 'text/html', 'text/css', 'text/x-python', 'text/x-java-source', 'text/x-c++src', 'application/json'
    ]
};
