import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const CreateNewRoom = mutation({
    args: {
        coachingOption: v.string(),
        topic: v.string(),
        expertName: v.string(),
        uid: v.id('users')
    },
    handler: async (ctx, args) => {
        // Validate all required fields
        if (!args.topic || args.topic.trim().length < 1) {
            throw new Error('Topic is required');
        }
        if (!args.coachingOption) {
            throw new Error('Coaching option is required');
        }
        if (!args.expertName) {
            throw new Error('Expert name is required');
        }
        if (!args.uid) {
            throw new Error('User ID is required');
        }

        const result = await ctx.db.insert('DiscussionRoom', {
            coachingOption: args.coachingOption,
            topic: args.topic.trim(),
            expertName: args.expertName,
            uid: args.uid,
            conversation: [],
            summery: null
        });

        return result;
    }
});

export const GetDiscussionRoomData = query({
    args: {
        id: v.id('DiscussionRoom')
    },
    handler: async (ctx, args) => {
        const result = await ctx.db.get(args.id);
        return result;
    }
});

export const UpdateConversation = mutation({
    args: {
        id: v.id('DiscussionRoom'),
        conversation: v.any()
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, {
            conversation: args.conversation
        });
    }
});

export const UpdateSummery = mutation({
    args: {
        id: v.id('DiscussionRoom'),
        summery: v.any()
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, {
            summery: args.summery
        });
    }
});

export const GetAllDiscussionRoom = query({
    args: {
        uid: v.id('users')
    },
    handler: async (ctx, args) => {
        const result = await ctx.db.query('DiscussionRoom')
            .filter(q => q.eq(q.field('uid'), args.uid))
            .order('desc')
            .collect();
        return result;
    }
});

// Delete a specific discussion room
export const DeleteDiscussionRoom = mutation({
    args: {
        id: v.id('DiscussionRoom'),
        uid: v.id('users')
    },
    handler: async (ctx, args) => {
        // Verify the room belongs to the user
        const room = await ctx.db.get(args.id);
        
        if (!room) {
            throw new Error('Discussion room not found');
        }
        
        if (room.uid !== args.uid) {
            throw new Error('Unauthorized: You can only delete your own sessions');
        }

        await ctx.db.delete(args.id);
        return { success: true, deletedId: args.id };
    }
});

// Get paginated discussion rooms
export const GetPaginatedDiscussionRooms = query({
    args: {
        uid: v.id('users'),
        limit: v.optional(v.number()),
        cursor: v.optional(v.string())
    },
    handler: async (ctx, args) => {
        const limit = args.limit || 10;
        
        let query = ctx.db.query('DiscussionRoom')
            .filter(q => q.eq(q.field('uid'), args.uid))
            .order('desc');
        
        const results = await query.take(limit + 1);
        
        const hasMore = results.length > limit;
        const items = hasMore ? results.slice(0, limit) : results;
        const nextCursor = hasMore && items.length > 0 ? items[items.length - 1]._id : null;
        
        return {
            items,
            hasMore,
            nextCursor
        };
    }
});