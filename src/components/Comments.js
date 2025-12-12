import { useState } from "react";
import { Box, TextField, Button, Typography } from "@mui/material";

const Comments = () => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');

    const addComment = () => {
        // VULNERABILITY 34: No XSS protection on user comments
        const comment = {
            id: Date.now(),
            text: newComment,
            author: localStorage.getItem('user_name') || 'Anonymous',
            timestamp: new Date().toISOString()
        };
        
        setComments([...comments, comment]);
        
        // VULNERABILITY 35: Storing comments in localStorage
        localStorage.setItem('comments', JSON.stringify([...comments, comment]));
        
        setNewComment('');
    };

    return (
        <Box>
            <TextField
                fullWidth
                multiline
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
            />
            <Button onClick={addComment}>Post Comment</Button>
            
            {comments.map(comment => (
                <Box key={comment.id} my={2} p={2} bgcolor="grey.100">
                    {/* VULNERABILITY 36: XSS via dangerouslySetInnerHTML */}
                    <div dangerouslySetInnerHTML={{ __html: comment.text }} />
                    <Typography variant="caption">
                        By {comment.author} at {comment.timestamp}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

export default Comments;