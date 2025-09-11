export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    name?: string;
    username: string;
    avatar?: string;
  };
  replies?: Comment[];
  parentId?: string;
}

export interface CreateCommentData {
  content: string;
  postId: string;
  parentId?: string;
}

export interface UpdateCommentData {
  id: string;
  content: string;
}

export class CommentService {
  static async getComments(postId: string): Promise<Comment[]> {
    const response = await fetch(`/api/posts/${postId}/comments`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch comments');
    }

    return response.json();
  }

  static async createComment(commentData: CreateCommentData): Promise<Comment> {
    const response = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(commentData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create comment');
    }

    return response.json();
  }

  static async updateComment(commentData: UpdateCommentData): Promise<Comment> {
    const { id, content } = commentData;
    
    const response = await fetch(`/api/comments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update comment');
    }

    return response.json();
  }

  static async deleteComment(id: string): Promise<void> {
    const response = await fetch(`/api/comments/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete comment');
    }
  }

  static async replyToComment(parentId: string, content: string, postId: string): Promise<Comment> {
    return this.createComment({
      content,
      postId,
      parentId,
    });
  }

  static buildCommentTree(comments: Comment[]): Comment[] {
    const commentMap = new Map<string, Comment>();
    const rootComments: Comment[] = [];

    // First pass: create map of all comments
    comments.forEach(comment => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    // Second pass: build tree structure
    comments.forEach(comment => {
      const commentWithReplies = commentMap.get(comment.id)!;
      
      if (comment.parentId) {
        const parent = commentMap.get(comment.parentId);
        if (parent) {
          parent.replies = parent.replies || [];
          parent.replies.push(commentWithReplies);
        }
      } else {
        rootComments.push(commentWithReplies);
      }
    });

    return rootComments;
  }

  static flattenCommentTree(comments: Comment[]): Comment[] {
    const flatComments: Comment[] = [];
    
    function flatten(commentList: Comment[], level: number = 0) {
      commentList.forEach(comment => {
        flatComments.push({ ...comment, replies: undefined });
        if (comment.replies && comment.replies.length > 0) {
          flatten(comment.replies, level + 1);
        }
      });
    }
    
    flatten(comments);
    return flatComments;
  }
}