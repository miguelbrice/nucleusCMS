
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { 
  GripVertical, 
  Trash2, 
  Type, 
  Image as ImageIcon, 
  Plus, 
  Save, 
  Globe, 
  Sparkles,
  Loader2
} from "lucide-react";
import { aiHeadlineSuggestions } from "@/ai/flows/ai-headline-suggestions";
import { summarizeArticle } from "@/ai/flows/article-summarization-flow";
import { useToast } from "@/hooks/use-toast";
import { articleService, Article } from "@/lib/services/article-service";
import { useAuth } from "@/lib/auth-context";

type Block = {
  id: string;
  type: "text" | "heading" | "image";
  content: string;
};

export default function EditorPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [blocks, setBlocks] = useState<Block[]>([
    { id: "1", type: "heading", content: "New Article" },
    { id: "2", type: "text", content: "" },
  ]);
  const [title, setTitle] = useState("Untitled Post");
  const [seoDescription, setSeoDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("General");
  const [status, setStatus] = useState<'Draft' | 'Review' | 'Published'>("Draft");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    if (id && id !== "new") {
      const loadArticle = async () => {
        setIsLoading(true);
        try {
          const article = await articleService.getArticle(id as string);
          if (article) {
            setTitle(article.title);
            setSeoDescription(article.seoDescription || "");
            setSlug(article.slug || "");
            setCategory(article.category || "General");
            setStatus(article.status || "Draft");
            setBlocks(article.blocks || []);
          }
        } catch (e) {
          toast({ title: "Error", description: "Failed to load article.", variant: "destructive" });
        } finally {
          setIsLoading(false);
        }
      };
      loadArticle();
    }
  }, [id]);

  const addBlock = (type: Block["type"]) => {
    const newBlock: Block = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      content: type === "image" ? "https://picsum.photos/seed/cms/800/400" : "",
    };
    setBlocks([...blocks, newBlock]);
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const updateBlock = (id: string, content: string) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, content } : b));
  };

  const handleSave = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const articleData: Omit<Article, 'id'> = {
        title,
        content: blocks.map(b => b.content).join("\n"),
        authorId: user.uid,
        authorName: user.displayName || "Unknown",
        status,
        category,
        slug: slug || title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
        seoDescription,
        blocks
      };

      if (id === "new") {
        const docRef = await articleService.createArticle(articleData);
        toast({ title: "Article Created", description: "Your new post has been saved." });
        router.push(`/editor/${docRef.id}`);
      } else {
        await articleService.updateArticle(id as string, articleData);
        toast({ title: "Article Updated", description: "Changes saved successfully." });
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to save article.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAiHeadlines = async () => {
    setIsAiLoading(true);
    try {
      const contentStr = blocks.map(b => b.content).join("\n");
      const result = await aiHeadlineSuggestions({ articleContent: contentStr });
      if (result.suggestedHeadlines.length > 0) {
        setTitle(result.suggestedHeadlines[0]);
        toast({ title: "AI Headline Generated", description: "Successfully updated headline." });
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to generate AI headlines.", variant: "destructive" });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAiSummary = async () => {
    setIsAiLoading(true);
    try {
      const contentStr = blocks.map(b => b.content).join("\n");
      const result = await summarizeArticle({ content: contentStr });
      setSeoDescription(result.summary);
      toast({ title: "AI Summary Generated", description: "Updated meta description." });
    } catch (e) {
      toast({ title: "Error", description: "Failed to summarize article.", variant: "destructive" });
    } finally {
      setIsAiLoading(false);
    }
  };

  if (isLoading && id !== "new") {
    return (
      <DashboardLayout>
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-headline font-bold text-primary">Content Editor</h1>
            <p className="text-sm text-muted-foreground">{id === "new" ? "Creating new post" : `Editing: ${title}`}</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <Globe size={16} /> Preview
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={isLoading}
              size="sm" 
              className="bg-accent hover:bg-accent/90 gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
              Save Changes
            </Button>
          </div>
        </div>

        <Tabs defaultValue="editor" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-card border border-border/40">
            <TabsTrigger value="editor">Block Editor</TabsTrigger>
            <TabsTrigger value="metadata">Metadata & SEO</TabsTrigger>
          </TabsList>

          <TabsContent value="editor" className="space-y-6">
            <Card className="border-none shadow-sm overflow-visible">
              <CardContent className="p-8 pt-12 space-y-8">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-4xl font-headline font-bold outline-none border-none placeholder:text-muted-foreground focus:ring-0 bg-transparent"
                  placeholder="Post Title..."
                />

                <div className="space-y-4">
                  {blocks.map((block) => (
                    <div key={block.id} className="group relative flex gap-4 items-start">
                      <div className="absolute -left-10 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                        <button className="p-1 hover:bg-secondary rounded text-muted-foreground"><GripVertical size={16}/></button>
                        <button onClick={() => removeBlock(block.id)} className="p-1 hover:bg-destructive/10 rounded text-destructive"><Trash2 size={16}/></button>
                      </div>

                      {block.type === "heading" && (
                        <input
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, e.target.value)}
                          className="w-full text-2xl font-headline font-semibold outline-none border-none focus:ring-0 bg-transparent"
                          placeholder="Section Heading..."
                        />
                      )}

                      {block.type === "text" && (
                        <textarea
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, e.target.value)}
                          className="w-full min-h-[100px] text-lg resize-none outline-none border-none focus:ring-0 bg-transparent leading-relaxed"
                          placeholder="Share your thoughts..."
                        />
                      )}

                      {block.type === "image" && (
                        <div className="w-full rounded-xl overflow-hidden border border-border/50 group/img relative">
                          <img src={block.content} alt="Block" className="w-full h-auto object-cover max-h-[400px]" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                            <Button variant="secondary" size="sm">Replace Image</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-8 border-t border-border/40 flex justify-center gap-4">
                  <Button variant="ghost" size="sm" onClick={() => addBlock("text")} className="gap-2 text-muted-foreground hover:text-primary">
                    <Plus size={16} /> Text
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => addBlock("heading")} className="gap-2 text-muted-foreground hover:text-primary">
                    <Plus size={16} /> Heading
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => addBlock("image")} className="gap-2 text-muted-foreground hover:text-primary">
                    <ImageIcon size={16} /> Image
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="metadata" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="md:col-span-2 border-none shadow-sm">
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Custom Slug</Label>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm bg-secondary/30 p-2 rounded-md border">
                      <span>nucleus-cms.com/post/</span>
                      <input 
                        value={slug} 
                        onChange={(e) => setSlug(e.target.value)} 
                        className="bg-transparent outline-none text-primary font-medium flex-1"
                        placeholder="new-post-slug"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Category</Label>
                      <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Marketing, Guide, etc." />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Status</Label>
                      <select 
                        value={status} 
                        onChange={(e) => setStatus(e.target.value as any)}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Review">Review</option>
                        <option value="Published">Published</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">SEO Title</Label>
                    <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Meta Title" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Meta Description</Label>
                    <Textarea 
                      value={seoDescription} 
                      onChange={(e) => setSeoDescription(e.target.value)} 
                      placeholder="Write a compelling summary for search engines..." 
                      className="min-h-[120px]"
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="border-none shadow-sm bg-accent text-white">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <Sparkles size={20} />
                      <h3 className="font-headline font-bold">Nucleus AI</h3>
                    </div>
                    <p className="text-xs opacity-90">Automate your metadata optimization using our smart content analysis tools.</p>
                    <div className="space-y-2">
                      <Button 
                        onClick={handleAiHeadlines} 
                        disabled={isAiLoading}
                        variant="secondary" 
                        className="w-full justify-start text-xs font-medium h-9"
                      >
                        {isAiLoading ? <Loader2 className="animate-spin mr-2" size={12} /> : null}
                        Optimize Headline
                      </Button>
                      <Button 
                        onClick={handleAiSummary} 
                        disabled={isAiLoading}
                        variant="secondary" 
                        className="w-full justify-start text-xs font-medium h-9"
                      >
                        {isAiLoading ? <Loader2 className="animate-spin mr-2" size={12} /> : null}
                        Auto-generate Meta
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm">
                  <CardContent className="p-6 space-y-4">
                    <h3 className="text-sm font-semibold">Search Preview</h3>
                    <div className="space-y-1">
                      <p className="text-blue-600 hover:underline cursor-pointer truncate font-medium text-base">{title}</p>
                      <p className="text-green-700 text-xs truncate">nucleus-cms.com › post › {slug || "..."}</p>
                      <p className="text-muted-foreground text-xs line-clamp-2">
                        {seoDescription || "No description set. Add one to improve search engine rankings."}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
