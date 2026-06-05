'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Send, BrainCircuit, History, Video, Loader2, Copy } from 'lucide-react';
import { aiHeadlineSuggestions } from '@/ai/flows/ai-headline-suggestions';
import { summarizeArticle } from '@/ai/flows/article-summarization-flow';
import { generateVideoTeaser } from '@/ai/flows/video-gen-flow';
import { useToast } from '@/hooks/use-toast';

export default function AssistantPage() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [result, setResult] = useState<{ type: 'headline' | 'summary' | 'video', content: string[] } | null>(null);
  const { toast } = useToast();

  const handleGenerateHeadlines = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setResult(null);
    try {
      const res = await aiHeadlineSuggestions({ articleContent: input });
      setResult({ type: 'headline', content: res.suggestedHeadlines });
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to generate headlines.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSummarize = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setResult(null);
    try {
      const res = await summarizeArticle({ content: input });
      setResult({ type: 'summary', content: [res.summary] });
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to summarize article.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!input.trim()) return;
    setIsVideoLoading(true);
    setResult(null);
    try {
      toast({ title: 'Generating Video', description: 'This may take up to a minute. Please wait...' });
      const res = await generateVideoTeaser({ prompt: input.slice(0, 200) });
      setResult({ type: 'video', content: [res.videoUrl] });
    } catch (e) {
      toast({ title: 'Error', description: 'Video generation failed. Check your API limits.', variant: 'destructive' });
    } finally {
      setIsVideoLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Nucleus AI Assistant</h1>
          <p className="text-muted-foreground mt-1">Harness the power of GenAI to transform your content.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BrainCircuit className="text-accent" size={20} />
                  Content Workspace
                </CardTitle>
                <CardDescription>Enter text or a brief description to generate headlines, summaries, or videos.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea 
                  placeholder="Paste your article draft or a video prompt here..." 
                  className="min-h-[250px] text-base leading-relaxed"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Button 
                    onClick={handleGenerateHeadlines} 
                    disabled={isLoading || isVideoLoading || !input}
                    className="gap-2 bg-primary"
                  >
                    {isLoading && result?.type === 'headline' ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />} 
                    Headlines
                  </Button>
                  <Button 
                    onClick={handleSummarize} 
                    disabled={isLoading || isVideoLoading || !input}
                    variant="outline"
                    className="gap-2"
                  >
                    {isLoading && result?.type === 'summary' ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} 
                    Summary
                  </Button>
                  <Button 
                    onClick={handleGenerateVideo} 
                    disabled={isLoading || isVideoLoading || !input}
                    variant="secondary"
                    className="gap-2 bg-accent text-white hover:bg-accent/90"
                  >
                    {isVideoLoading ? <Loader2 className="animate-spin" size={16} /> : <Video size={16} />} 
                    Video Teaser
                  </Button>
                </div>
              </CardContent>
            </Card>

            {result && (
              <Card className="border-none shadow-md bg-accent/5 animate-in fade-in slide-in-from-bottom-4">
                <CardHeader>
                  <CardTitle className="text-accent flex items-center gap-2">
                    <Sparkles size={18} />
                    AI Result
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.type === 'headline' && (
                    <div className="space-y-3">
                      {result.content.map((h, i) => (
                        <div key={i} className="p-4 bg-white rounded-lg border border-accent/20 flex justify-between items-center group">
                          <span className="font-medium">{h}</span>
                          <Button variant="ghost" size="sm" onClick={() => {
                            navigator.clipboard.writeText(h);
                            toast({ title: 'Copied', description: 'Headline copied to clipboard.' });
                          }}>
                            <Copy size={14} className="mr-2" /> Copy
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.type === 'summary' && (
                    <div className="p-6 bg-white rounded-lg border border-accent/20">
                      <p className="text-lg leading-relaxed text-foreground">{result.content[0]}</p>
                    </div>
                  )}

                  {result.type === 'video' && (
                    <div className="space-y-4">
                      <div className="rounded-xl overflow-hidden aspect-video bg-black border border-accent/20">
                        <video controls className="w-full h-full">
                          <source src={result.content[0]} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      </div>
                      <p className="text-sm text-muted-foreground text-center italic">
                        Generated cinematic teaser based on your content.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {(isLoading || isVideoLoading) && !result && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="animate-spin text-accent" size={48} />
                <p className="text-muted-foreground animate-pulse">
                  {isVideoLoading ? "Creating cinematic video content..." : "Analyzing your text..."}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <History size={16} /> Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-3 text-muted-foreground">
                <p>• <strong>Headlines</strong> work best with article drafts.</p>
                <p>• <strong>Summaries</strong> are optimized for SEO meta descriptions.</p>
                <p>• <strong>Video Teasers</strong> use Google Veo. Describe a scene or provide the first 200 characters of your article for best results.</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-primary text-primary-foreground">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-headline font-bold">Pro Tip</h3>
                <p className="text-sm opacity-90">
                  Be descriptive! For video generation, mention style (e.g., "cinematic", "cyberpunk", "minimalist") to get better visuals.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
