import React, { useState, useMemo, useEffect } from 'react';
import { COLORS, SOCIAL_POSTS_TEMPLATES, DEFAULT_CHARACTERS, SYSTEM_PAGES } from '../constants';
import { Mascot } from './Mascot';
import { CharacterProfile, UserProfile, Theme, ChatSession } from '../types';
import { generateSocialComment, generateSocialReply } from '../geminiService';

interface CharacterReaction {
  characterId: string;
  name: string;
  avatar: string;
  emoji: string;
}

interface SocialPost {
  id: string;
  characterId?: string; 
  pageId?: string; // If system page
  userId?: string; // If user post
  content: string;
  likes: number;
  time: string;
  comments: any[];
  totalComments: number;
  type: string;
  likedByCharacters?: string[]; // IDs of characters who liked this post
  reactions?: CharacterReaction[]; // Emoji reactions by characters
}

interface SocialFeedProps {
  activeUserProfile: UserProfile;
  characters: CharacterProfile[];
  sessions?: ChatSession[];
  onLike: (characterId: string) => void;
  onBack: () => void;
  theme: Theme;
}

const Icons = {
  Heart: ({ filled, theme }: { filled: boolean; theme: Theme }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? theme.PRIMARY : "none"} stroke={filled ? theme.PRIMARY : "currentColor"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.94-8.94 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  ),
  Message: ({ theme }: { theme: Theme }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.TEXT_MUTED }}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  ),
  Share: ({ theme }: { theme: Theme }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.TEXT_MUTED }}>
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
      <polyline points="16 6 12 2 8 6"></polyline>
      <line x1="12" y1="2" x2="12" y2="15"></line>
    </svg>
  ),
  Plus: ({ theme }: { theme: Theme }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.PRIMARY }}>
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Check: ({ theme }: { theme: Theme }) => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill={theme.PRIMARY} stroke="white" strokeWidth="2">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  ),
  Trash: ({ theme }: { theme: Theme }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-60 hover:opacity-100 transition-opacity">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  )
};

const SocialFeed: React.FC<SocialFeedProps> = ({ activeUserProfile, characters, sessions, onLike, onBack, theme }) => {
  const [activeTab, setActiveTab] = useState<'public' | 'friends' | 'discovery'>('public');
  const [likedPosts, setLikedPosts] = useState<string[]>(() => {
    const saved = localStorage.getItem('aetheria_liked_posts');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('aetheria_liked_posts', JSON.stringify(likedPosts));
  }, [likedPosts]);
  
  const [userPostContent, setUserPostContent] = useState('');
  const [posts, setPosts] = useState<SocialPost[]>(() => {
    const saved = localStorage.getItem('aetheria_social_posts');
    const lastUpdated = localStorage.getItem('aetheria_social_posts_lastUpdated');
    const today = new Date().toDateString();

    const getAllTemplates = () => SOCIAL_POSTS_TEMPLATES.map(p => ({
      ...p,
      comments: p.comments.map(c => ({...c, likes: 0, likedBy: []}))
    })) as SocialPost[];

    if (saved && lastUpdated === today) {
      try {
        const parsed = JSON.parse(saved) as SocialPost[];
        return Array.from(new Map(parsed.map(p => [p.id, p])).values());
      } catch (e) {
        console.error("Error parsing saved posts:", e);
      }
    }
    
    // If date changed or no saved data, refresh public posts
    const allTemplates = getAllTemplates();
    const publicTemplates = allTemplates.filter(p => p.type === 'public');

    if (saved) {
        const savedPosts = JSON.parse(saved) as SocialPost[];
        const userAndFriendPosts = savedPosts.filter(p => p.type !== 'public');
        const newPosts = [...publicTemplates, ...userAndFriendPosts];
        const uniquePosts = Array.from(new Map(newPosts.map(p => [p.id, p])).values());
        localStorage.setItem('aetheria_social_posts_lastUpdated', today);
        return uniquePosts;
    }

    localStorage.setItem('aetheria_social_posts_lastUpdated', today);
    return allTemplates;
  });

  const [friends, setFriends] = useState<string[]>(() => {
    const saved = localStorage.getItem('aetheria_followed_chars');
    return saved ? JSON.parse(saved) : [DEFAULT_CHARACTERS[0].id];
  });

  // State for user replies/comments
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [replyingTo, setReplyingTo] = useState<{
    postId: string;
    commentId: string;
    characterId?: string;
    name: string;
    content: string;
  } | null>(null);

  useEffect(() => {
    localStorage.setItem('aetheria_social_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('aetheria_followed_chars', JSON.stringify(friends));
  }, [friends]);

  // Identify which characters have been chatted with (Sang, Aetheria, etc.)
  const chattedCharacterIds = useMemo(() => {
    const ids: string[] = [];
    
    if (sessions && sessions.length > 0) {
      sessions.forEach(s => {
        if (s.characterId) ids.push(s.characterId);
      });
    }
    
    try {
      const saved = localStorage.getItem('aetheria_chat_sessions');
      if (saved) {
        const parsed = JSON.parse(saved) as any[];
        parsed.forEach(s => {
          if (s.characterId) ids.push(s.characterId);
        });
      }
    } catch (e) {}

    characters.forEach(c => {
      if (c.chat_history && c.chat_history.length > 0) {
        ids.push(c.id);
      }
    });

    return Array.from(new Set(ids));
  }, [sessions, characters]);

  // Commenting target NPCs who should interact (chatted chars OR special fallbacks Sang, Aetheria)
  const commentingCharacters = useMemo(() => {
    const target = characters.filter(c => {
      const nameLower = c.name.toLowerCase();
      const isTargetName = nameLower.includes('sang') || nameLower.includes('sáng') || nameLower.includes('aetheria');
      const hasChatted = chattedCharacterIds.includes(c.id);
      return hasChatted || isTargetName;
    });
    // Fallback if none matched
    if (target.length === 0 && characters.length > 0) {
      return characters.slice(0, 2);
    }
    return target;
  }, [characters, chattedCharacterIds]);

  const handleLike = (postId: string, charId?: string) => {
    if (likedPosts.includes(postId)) return;
    setLikedPosts([...likedPosts, postId]);
    if (charId) onLike(charId);
  };

  const handleRefresh = () => {
    const userPosts = posts.filter(p => p.type !== 'public');
    const publicTemplates = SOCIAL_POSTS_TEMPLATES.filter(p => p.type === 'public');
    
    const shuffledPublic = [...publicTemplates]
      .sort(() => 0.5 - Math.random())
      .slice(0, 5)
      .map(p => ({
        ...p,
        comments: p.comments.map(c => ({...c, likes: 0, likedBy: []}))
      })) as SocialPost[];
      
    const newPosts = [...shuffledPublic, ...userPosts];
    const uniquePosts = Array.from(new Map(newPosts.map(p => [p.id, p])).values());
    setPosts(uniquePosts);
    localStorage.removeItem('aetheria_social_posts_lastUpdated');
  };

  const handleCreatePost = async () => {
    if (!userPostContent.trim()) return;
    const postId = `upost-${Date.now()}`;
    const newPost: SocialPost = {
      id: postId,
      userId: activeUserProfile.id,
      content: userPostContent,
      likes: 0,
      time: "Vừa xong",
      comments: [],
      totalComments: 0,
      type: 'friend',
      likedByCharacters: [],
      reactions: []
    };
    setPosts([newPost, ...posts]);
    const contentToComment = userPostContent;
    setUserPostContent('');
    setActiveTab('friends');

    // NPC Interaction Logic: all chatted characters will comment, heart, and add emojis
    setTimeout(async () => {
      const targetNPCs = commentingCharacters;
      
      for (const char of targetNPCs) {
        // Natural delay for realistic social scrolling
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2000));
        
        const emojisList = ["❤️", "💖", "🔥", "✨", "🥰", "👍", "😮", "💬"];
        const chosenEmoji = emojisList[Math.floor(Math.random() * emojisList.length)];

        try {
          // generateSocialComment uses Gemini AI with strict rules
          const commentText = await generateSocialComment(char, contentToComment, activeUserProfile);
          
          setPosts(prevPosts => prevPosts.map(p => {
            if (p.id === postId) {
              const newComment = {
                id: `comment-${Date.now()}-${char.id}`,
                characterId: char.id,
                name: char.name,
                avatar: char.avatar,
                content: commentText,
                time: "Vừa xong",
                likes: 0,
                likedBy: []
              };

              const currentReactions = p.reactions || [];
              const alreadyReacted = currentReactions.some(r => r.characterId === char.id);
              const updatedReactions = alreadyReacted ? currentReactions : [
                ...currentReactions,
                {
                  characterId: char.id,
                  name: char.name,
                  avatar: char.avatar,
                  emoji: chosenEmoji
                }
              ];

              return {
                ...p,
                comments: [...p.comments, newComment],
                totalComments: p.totalComments + 1,
                likes: p.likes + 1,
                likedByCharacters: Array.from(new Set([...(p.likedByCharacters || []), char.id])),
                reactions: updatedReactions
              };
            }
            return p;
          }));
        } catch (error) {
          console.error("Error generating NPC comment:", error);
        }
      }
    }, 1000);
  };

  const handleAddComment = async (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    // Reset input
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const originalReplyingTo = replyingTo;
    setReplyingTo(null);

    const commentId = `comment-${Date.now()}`;
    const commentContent = originalReplyingTo 
      ? `Trả lời @${originalReplyingTo.name}: ${text}` 
      : text;

    const newComment = {
      id: commentId,
      name: activeUserProfile.display_name,
      avatar: activeUserProfile.avatar,
      content: commentContent,
      time: "Vừa xong",
      userId: activeUserProfile.id,
      likes: 0,
      likedBy: [] as string[]
    };

    setPosts(prevPosts => prevPosts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, newComment],
          totalComments: p.totalComments + 1
        };
      }
      return p;
    }));

    // If user is replying to a character's comment, trigger auto-like and comment reply!
    if (originalReplyingTo && originalReplyingTo.characterId) {
      const char = characters.find(c => c.id === originalReplyingTo.characterId);
      if (char) {
        // 1. Character auto-hearts (thả tim) user's reply message
        setTimeout(() => {
          setPosts(prevPosts => prevPosts.map(p => {
            if (p.id === postId) {
              const updated = p.comments.map(c => {
                if (c.id === commentId) {
                  const currentLikes = c.likes || 0;
                  const currentLikedBy = c.likedBy || [];
                  if (!currentLikedBy.includes(char.id)) {
                    return {
                      ...c,
                      likes: currentLikes + 1,
                      likedBy: [...currentLikedBy, char.id]
                    };
                  }
                }
                return c;
              });
              return { ...p, comments: updated };
            }
            return p;
          }));
        }, 1200);

        // 2. Character writes a reply comment back using Gemini
        setTimeout(async () => {
          try {
            const replyText = await generateSocialReply(
              char,
              originalReplyingTo.content,
              text,
              activeUserProfile
            );

            const replyCommentId = `comment-${Date.now()}-${char.id}-reply`;
            const npcReplyComment = {
              id: replyCommentId,
              characterId: char.id,
              name: char.name,
              avatar: char.avatar,
              content: `@${activeUserProfile.display_name} ${replyText}`,
              time: "Vừa xong",
              likes: 0,
              likedBy: [] as string[]
            };

            setPosts(prevPosts => prevPosts.map(p => {
              if (p.id === postId) {
                return {
                  ...p,
                  comments: [...p.comments, npcReplyComment],
                  totalComments: p.totalComments + 1
                };
              }
              return p;
            }));
          } catch (e) {
            console.error("Error generating back reply comment:", e);
          }
        }, 2500);
      }
    }
  };

  const handleLikeComment = (postId: string, commentId: string) => {
    setPosts(prevPosts => prevPosts.map(p => {
      if (p.id === postId) {
        const updated = p.comments.map(c => {
          if (c.id === commentId) {
            const currentLikedBy = c.likedBy || [];
            const userLiked = currentLikedBy.includes('user');
            return {
              ...c,
              likes: (c.likes || 0) + (userLiked ? -1 : 1),
              likedBy: userLiked ? currentLikedBy.filter((id: string) => id !== 'user') : [...currentLikedBy, 'user']
            };
          }
          return c;
        });
        return { ...p, comments: updated };
      }
      return p;
    }));
  };

  const toggleFriend = (id: string) => {
    setFriends(prev => prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]);
  };

  const handleDeletePost = (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const filteredPosts = useMemo(() => {
    if (activeTab === 'public') {
      return posts.filter(p => p.type === 'public');
    }
    if (activeTab === 'friends') {
      return posts.filter(p => p.userId === activeUserProfile.id || (p.characterId && friends.includes(p.characterId)));
    }
    return [];
  }, [posts, activeTab, friends, activeUserProfile.id]);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
      <header className="shrink-0 w-full px-6 flex items-center justify-between border-b backdrop-blur-md z-20" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1.25rem', backgroundColor: `${theme.BACKGROUND}B3`, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full transition-all" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button onClick={handleRefresh} className="w-10 h-10 flex items-center justify-center rounded-full transition-all" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>Aetheria World</h2>
            <p className="text-[9px] font-black uppercase tracking-widest" style={{ color: theme.ACCENT }}>Public • Friends • Discovery</p>
          </div>
        </div>
        <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-inner rotate-12 overflow-hidden border" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.PRIMARY }}>
           {activeUserProfile.avatar ? <img src={activeUserProfile.avatar} className="w-full h-full object-cover" alt="" /> : <span className="text-xl">🌸</span>}
        </div>
      </header>

      {/* Tabs Bar */}
      <div className="flex px-6 pt-4 gap-2 shrink-0 border-b pb-4" style={{ backgroundColor: `${theme.BACKGROUND}66`, borderColor: theme.BORDER }}>
        <button 
          onClick={() => setActiveTab('public')}
          className={`px-6 py-3 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all ${activeTab === 'public' ? 'text-white shadow-lg' : 'hover:bg-white/10'}`}
          style={{ 
            backgroundColor: activeTab === 'public' ? theme.PRIMARY : `${theme.SURFACE}99`,
            color: activeTab === 'public' ? '#FFFFFF' : theme.TEXT_MUTED,
            boxShadow: activeTab === 'public' ? `0 10px 15px -3px ${theme.PRIMARY}33` : 'none'
          }}
        >
          Public
        </button>
        <button 
          onClick={() => setActiveTab('friends')}
          className={`px-6 py-3 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all ${activeTab === 'friends' ? 'text-white shadow-lg' : 'hover:bg-white/10'}`}
          style={{ 
            backgroundColor: activeTab === 'friends' ? theme.PRIMARY : `${theme.SURFACE}99`,
            color: activeTab === 'friends' ? '#FFFFFF' : theme.TEXT_MUTED,
            boxShadow: activeTab === 'friends' ? `0 10px 15px -3px ${theme.PRIMARY}33` : 'none'
          }}
        >
          Bạn bè
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
        <div className="max-w-2xl mx-auto space-y-8 pb-8">
          
          {/* Post Composer - Only in Friends Tab */}
          {activeTab === 'friends' && (
            <div className="p-6 rounded-[2.5rem] shadow-sm border animate-fadeIn" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 overflow-hidden shadow-inner" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
                   {activeUserProfile.avatar ? <img src={activeUserProfile.avatar} className="w-full h-full object-cover" alt="" /> : <span className="text-xl">🌸</span>}
                </div>
                <div className="flex-1">
                  <textarea 
                    value={userPostContent}
                    onChange={(e) => setUserPostContent(e.target.value)}
                    placeholder={`${activeUserProfile.display_name} ơi, bạn đang nghĩ gì?`}
                    className="w-full bg-transparent border-none focus:ring-0 text-base font-bold p-0 h-10 resize-none outline-none"
                    style={{ color: theme.TEXT }}
                  />
                  <div className="flex justify-between items-center mt-4">
                    <div className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full" style={{ color: theme.ACCENT, backgroundColor: `${theme.ACCENT}1A` }}>Hồ sơ: {activeUserProfile.role}</div>
                    <button 
                      onClick={handleCreatePost}
                      disabled={!userPostContent.trim()}
                      className="px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg disabled:opacity-30 transition-all"
                      style={{ 
                        backgroundColor: theme.PRIMARY, 
                        color: '#FFFFFF',
                        boxShadow: `0 10px 15px -3px ${theme.PRIMARY}33`
                      }}
                    >
                      Đăng bài
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Feed Layers (Public or Friends) */}
          <div className="space-y-8 animate-fadeIn">
              {filteredPosts.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center opacity-30 text-center">
                   <Mascot size={120} mood="thinking" theme={theme} />
                   <p className="mt-6 font-black text-xs uppercase tracking-widest" style={{ color: theme.TEXT }}>Không có bài viết nào</p>
                   <p className="text-[9px] font-bold mt-2" style={{ color: theme.TEXT_MUTED }}>Hãy bắt đầu kết nối với thế giới Aetheria</p>
                </div>
              ) : (
                filteredPosts.map(post => {
                  const char = post.characterId ? (characters || []).find(c => c.id === post.characterId) : null;
                  const page = post.pageId ? SYSTEM_PAGES.find(p => p.id === post.pageId) : null;
                  const isPostLiked = likedPosts.includes(post.id);
                  const postComments = post.comments || [];
                  const activeCommentInput = commentInputs[post.id] || '';

                  // Characters who loved this post
                  const postLoverNames = (post.likedByCharacters || []).map(id => {
                    return characters.find(c => c.id === id)?.name || '';
                  }).filter(Boolean);

                  return (
                    <div key={post.id} className="p-6 rounded-[2.5rem] shadow-sm border animate-fadeIn" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                      
                      {/* Top profile banner of post */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 flex items-center justify-center shrink-0 shadow-inner overflow-hidden ${page ? 'rounded-2xl border' : 'rounded-full border'}`} style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
                            {page ? (
                              <span className="text-xl">{page.avatar}</span>
                            ) : char?.avatar ? (
                              <img src={char.avatar || undefined} className="w-full h-full object-cover" alt="" />
                            ) : post.userId === activeUserProfile.id && activeUserProfile.avatar ? (
                              <img src={activeUserProfile.avatar || undefined} className="w-full h-full object-cover" alt="" />
                            ) : (
                              <span className="text-xl">🌸</span>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-black tracking-tight" style={{ color: page ? theme.PRIMARY : theme.TEXT }}>
                                {page ? page.name : (char ? char.name : (post.userId === activeUserProfile.id ? `${activeUserProfile.display_name} (Bạn)` : 'User'))}
                              </h4>
                              {page?.verified && <div style={{ color: theme.PRIMARY }}><Icons.Check theme={theme} /></div>}
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>{post.time} • {page ? page.category : 'Cá nhân'}</span>
                          </div>
                        </div>

                        {/* Delete button for user's own post */}
                        {post.userId === activeUserProfile.id && (
                          <button 
                            onClick={() => handleDeletePost(post.id)}
                            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-all text-red-500/70 hover:text-red-500"
                            title="Xóa bài đăng"
                            id={`delete-post-${post.id}`}
                          >
                            <Icons.Trash theme={theme} />
                          </button>
                        )}
                      </div>
                      
                      {/* Post body */}
                      <p className="font-medium leading-relaxed mb-4" style={{ color: theme.TEXT }}>
                        {post.content}
                      </p>

                      {/* Display Emoji Reactions & Hearts from characters */}
                      {post.reactions && post.reactions.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4 animate-fadeIn">
                          {post.reactions.map((react, i) => (
                            <span 
                              key={i} 
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 shadow-sm animate-bounce"
                              style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER, color: theme.TEXT }}
                            >
                              <img src={react.avatar} className="w-4 h-4 rounded-full object-cover border" style={{ borderColor: theme.BORDER }} alt="" />
                              <span className="text-xs">{react.emoji}</span>
                              <span className="opacity-80 font-black text-[9px]">{react.name}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Loved lists banner */}
                      {postLoverNames.length > 0 && (
                        <p className="text-[10px] font-bold mb-4 flex items-center gap-1 animate-fadeIn" style={{ color: theme.PRIMARY }}>
                          <span className="animate-pulse">💖</span> Lớp học của bạn: <strong>{postLoverNames.join(', ')}</strong> và những người khác đã thả tim bài viết này.
                        </p>
                      )}
                      
                      {/* Social Actions button row */}
                      <div className="flex items-center gap-6 pt-4 border-t" style={{ borderColor: theme.BORDER }}>
                          <button onClick={() => handleLike(post.id, post.characterId)} className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors`} style={{ color: isPostLiked ? theme.PRIMARY : theme.TEXT_MUTED }}>
                            <Icons.Heart filled={isPostLiked} theme={theme} /> {post.likes + (isPostLiked ? 1 : 0)}
                          </button>
                          <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors" style={{ color: theme.TEXT_MUTED }}>
                            <Icons.Message theme={theme} /> {postComments.length}
                          </button>
                          <button className="ml-auto transition-colors" style={{ color: theme.TEXT_MUTED }}>
                            <Icons.Share theme={theme} />
                          </button>
                      </div>

                      {/* Comments stream */}
                      {postComments.length > 0 && (
                        <div className="mt-6 space-y-4 pt-6 border-t" style={{ borderColor: theme.BORDER }}>
                          {postComments.map((comment: any, idx: number) => {
                            const isCommentLiked = (comment.likedBy || []).includes('user');
                            const likedByNPCs = (comment.likedBy || []).filter((id: string) => id !== 'user').map((id: string) => {
                              return characters.find(c => c.id === id)?.name || '';
                            }).filter(Boolean);

                            return (
                              <div key={comment.id || `comment-${idx}`} className="flex gap-3 animate-fadeIn">
                                <div className="w-8 h-8 rounded-full border overflow-hidden shrink-0" style={{ borderColor: theme.BORDER }}>
                                  {comment.avatar ? (
                                    <img src={comment.avatar || undefined} className="w-full h-full object-cover" alt="" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-[10px]">👤</div>
                                  )}
                                </div>
                                <div className="flex-1 bg-black/5 p-3 rounded-2xl rounded-tl-none relative" style={{ backgroundColor: `${theme.SURFACE}66` }}>
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-[10px] font-black" style={{ color: theme.TEXT }}>{comment.name}</span>
                                    <span className="text-[8px] opacity-50" style={{ color: theme.TEXT_MUTED }}>{comment.time}</span>
                                  </div>
                                  <p className="text-xs font-medium pr-10" style={{ color: theme.TEXT }}>{comment.content}</p>

                                  {/* Heart count and tiny sparkles of character liking are displayed here */}
                                  {comment.likes > 0 && (
                                    <div className="absolute right-3 bottom-2 flex items-center gap-1 bg-white/80 dark:bg-black/30 backdrop-blur-sm border px-1.5 py-0.5 rounded-full select-none" style={{ borderColor: theme.BORDER }}>
                                      <span className="text-[9px] animate-pulse">❤️</span>
                                      <span className="text-[8px] font-black" style={{ color: theme.PRIMARY }}>{comment.likes}</span>
                                    </div>
                                  )}

                                  {/* Sub Actions under comment (Like, Reply, heart indicators) */}
                                  <div className="flex items-center gap-3 mt-2 pt-1.5 border-t border-black/5 dark:border-white/5">
                                    <button 
                                      onClick={() => handleLikeComment(post.id, comment.id)}
                                      className="text-[9px] font-bold uppercase tracking-wider transition-colors hover:opacity-100 opacity-60"
                                      style={{ color: isCommentLiked ? theme.PRIMARY : theme.TEXT }}
                                    >
                                      {isCommentLiked ? 'Yêu thích' : 'Thích'}
                                    </button>
                                    <button 
                                      onClick={() => setReplyingTo({
                                        postId: post.id,
                                        commentId: comment.id,
                                        characterId: comment.characterId,
                                        name: comment.name,
                                        content: comment.content
                                      })}
                                      className="text-[9px] font-bold uppercase tracking-wider transition-colors hover:opacity-100 opacity-60"
                                      style={{ color: theme.TEXT }}
                                    >
                                      Trả lời
                                    </button>

                                    {likedByNPCs.length > 0 && (
                                      <span className="text-[8px] font-black uppercase text-pink-400 dark:text-pink-300 ml-auto animate-fadeIn">
                                        👉 {likedByNPCs.join(', ')} đã thả tim
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Comment Input Box for user */}
                      <div className="mt-6 pt-4 border-t flex flex-col gap-2" style={{ borderColor: theme.BORDER }}>
                        
                        {/* active replying target info banner */}
                        {replyingTo && replyingTo.postId === post.id && (
                          <div className="flex items-center justify-between px-4 py-2 rounded-xl text-[10px] font-bold bg-pink-500/10 border border-pink-500/20 text-[#CD6889] animate-fadeIn">
                            <span>Đang trả lời bình luận của <strong>{replyingTo.name}</strong></span>
                            <button 
                              onClick={() => setReplyingTo(null)}
                              className="text-[9px] uppercase tracking-wider font-extrabold hover:underline"
                            >
                              Hủy
                            </button>
                          </div>
                        )}

                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full border overflow-hidden shrink-0" style={{ borderColor: theme.BORDER }}>
                            {activeUserProfile.avatar ? <img src={activeUserProfile.avatar} className="w-full h-full object-cover" alt="" /> : <span className="text-sm">🌸</span>}
                          </div>
                          <input 
                            type="text"
                            value={activeCommentInput}
                            onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddComment(post.id);
                            }}
                            placeholder={replyingTo && replyingTo.postId === post.id ? `Trả lời ${replyingTo.name}...` : "Viết bình luận..."}
                            className="flex-1 bg-black/5 dark:bg-white/5 border border-transparent focus:border-red-300 outline-none rounded-xl px-4 py-2 text-xs font-bold"
                            style={{ 
                              borderColor: activeCommentInput.trim() ? `${theme.PRIMARY}50` : 'transparent',
                              color: theme.TEXT 
                            }}
                          />
                          <button 
                            onClick={() => handleAddComment(post.id)}
                            disabled={!activeCommentInput.trim()}
                            className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider shadow-md disabled:opacity-30 transition-all text-white"
                            style={{ 
                              backgroundColor: theme.PRIMARY 
                            }}
                          >
                            Gửi
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })
              )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default SocialFeed;
