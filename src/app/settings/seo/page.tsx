
'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Globe, Search, Save, Info, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { settingsService, SiteSettings } from '@/lib/services/settings-service';

export default function SeoSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: 'Nucleus CMS',
    defaultSeoDescription: 'The Intelligent Ecosystem for Content Creators',
    gaId: 'G-XXXXXXXXXX'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await settingsService.getSettings();
        if (data) setSettings(data);
      } catch (e) {
        toast({ title: 'Error', description: 'Failed to load settings.', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await settingsService.updateSettings(settings);
      toast({ title: 'Settings Saved', description: 'Global SEO configuration updated successfully.' });
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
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
      <div className="space-y-8 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Global SEO Settings</h1>
          <p className="text-muted-foreground mt-1">Configure how your site appears in search engines and track performance.</p>
        </div>

        <div className="grid gap-8">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe size={20} className="text-accent" />
                Site Identity
              </CardTitle>
              <CardDescription>Basic information used across your entire website.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Site Name</Label>
                <Input 
                  value={settings.siteName} 
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} 
                />
              </div>
              <div className="space-y-2">
                <Label>Global Meta Description</Label>
                <Textarea 
                  value={settings.defaultSeoDescription} 
                  onChange={(e) => setSettings({ ...settings, defaultSeoDescription: e.target.value })}
                  placeholder="A brief summary of your site..."
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search size={20} className="text-accent" />
                Analytics & Tracking
              </CardTitle>
              <CardDescription>Connect third-party tools to monitor site traffic.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Google Analytics Measurement ID</Label>
                <Input 
                  value={settings.gaId} 
                  onChange={(e) => setSettings({ ...settings, gaId: e.target.value })} 
                  placeholder="G-XXXXXXXXXX" 
                />
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Info size={10} /> Find this in your Google Analytics Admin panel.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-secondary/20">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Search Result Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-white rounded-lg border border-border/50 space-y-1">
                <p className="text-blue-600 font-medium text-lg leading-tight hover:underline cursor-pointer">{settings.siteName}</p>
                <p className="text-green-700 text-xs">https://your-domain.com</p>
                <p className="text-muted-foreground text-sm line-clamp-2">{settings.defaultSeoDescription}</p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-accent hover:bg-accent/90 gap-2 px-8"
            >
              {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
              Save Global Settings
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
