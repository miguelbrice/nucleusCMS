
'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Send, BrainCircuit, History } from 'lucide-react';
import { aiHeadlineSuggestions } from '@/ai/flows/ai-headline-suggestions';
import { summarizeArticle } from '@/ai/flows/article-summarization-flow';
import { useToast } from '@/hooks/use-toast';

export default function AssistantPage() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ type: 'headline' | 'summary', content: string[] } | null>(null);
  const { toast } = useToast();

  const handleGenerateHeadlines = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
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
    try {
      const res = await summarizeArticle({ content: input });
      setResult({ type: 'summary', content: [res.summary] });
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to summarize article.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Nucleus AI Assistant</h1>
          <p className="text-muted-foreground mt-1">Harness the power of AI to optimize your content workflow.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BrainCircuit className="text-accent" size={20} />
                  Context Input
                </CardTitle>
                <CardDescription>Paste your article draft or notes here for analysis.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea 
                  placeholder="Paste your content here..." 
                  className="min-h-[300px] text-base leading-relaxed"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <div className="flex gap-4">
                  <Button 
                    onClick={handleGenerateHeadlines} 
                    disabled={isLoading || !input}
                    className="flex-1 gap-2 bg-primary"
                  >
                    <Sparkles size={16} /> Generate Headlines
                  </Button>
                  <Button 
                    onClick={handleSummarize} 
                    disabled={isLoading || !input}
                    variant="outline"
                    className="flex-1 gap-2"
                  >
                    <Send size={16} /> Create Summary
                  </Button>
                </div>
              </CardContent>
            </Card>

            {result && (
              <Card className="border-none shadow-md bg-accent/5 animate-in fade-in slide-in-from-bottom-4">
                <CardHeader>
                  <CardTitle className="text-accent">AI Suggestions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.type === 'headline' ? (
                    <div className="space-y-3">
                      {result.content.map((h, i) => (
                        <div key={i} className="p-4 bg-white rounded-lg border border-accent/20 flex justify-between items-center group">
                          <span className="font-medium">{h}</span>
                          <Button variant="ghost" size="sm" onClick={() => {
                            navigator.clipboard.writeText(h);
                            toast({ title: 'Copied', description: 'Headline copied to clipboard.' });
                          }}>Copy</Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 bg-white rounded-lg border border-accent/20">
                      <p className="text-lg leading-relaxed">{result.content[0]}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <History size={16} /> Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground italic">
                  Your session history will appear here...
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-primary text-primary-foreground">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-headline font-bold">Pro Tip</h3>
                <p className="text-sm opacity-90">
                  Providing more context in your input leads to significantly better headline and summary results.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
