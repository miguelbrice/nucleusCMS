"use client";

import React from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  FileText, 
  Eye, 
  MessageSquare, 
  TrendingUp,
  Clock,
  ArrowUpRight,
  Sparkles
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const stats = [
    { name: "Total Posts", value: "24", icon: FileText, change: "+3 this month" },
    { name: "Total Views", value: "12.5k", icon: Eye, change: "+15% vs last week" },
    { name: "Active Drafts", value: "5", icon: Clock, change: "Updated today" },
    { name: "Comments", value: "148", icon: MessageSquare, change: "+12 pending" },
  ];

  const recentPosts = [
    { title: "Building Scalable Architecture", status: "Published", date: "2 hours ago", views: "1.2k" },
    { title: "The Future of Web Design", status: "Draft", date: "1 day ago", views: "0" },
    { title: "Mastering Next.js 15", status: "Published", date: "3 days ago", views: "3.4k" },
    { title: "AI Trends for 2025", status: "Review", date: "5 days ago", views: "120" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Workspace Overview</h1>
          <p className="text-muted-foreground mt-1">Manage your content ecosystem and track performance.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.name} className="border-none shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
                <stat.icon className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <TrendingUp size={12} className="text-accent" />
                  {stat.change}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-7">
          <Card className="md:col-span-4 border-none shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="font-headline">Recent Content</CardTitle>
                  <CardDescription>Your most recently modified posts and pages.</CardDescription>
                </div>
                <button className="text-sm font-medium text-accent hover:underline flex items-center gap-1">
                  View All <ArrowUpRight size={14} />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {recentPosts.map((post) => (
                  <div key={post.title} className="flex items-center justify-between border-b border-border/40 pb-4 last:border-0 last:pb-0 group">
                    <div className="space-y-1">
                      <p className="font-medium group-hover:text-accent transition-colors cursor-pointer">{post.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant={post.status === "Published" ? "default" : "secondary"} className="text-[10px] py-0 h-4">
                          {post.status}
                        </Badge>
                        <span>•</span>
                        <span>{post.date}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{post.views}</div>
                      <div className="text-[10px] text-muted-foreground">Views</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-3 border-none shadow-sm bg-primary text-primary-foreground overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Sparkles size={120} />
            </div>
            <CardHeader>
              <CardTitle className="font-headline">Nucleus AI Assistant</CardTitle>
              <CardDescription className="text-primary-foreground/70">Boost your content workflow with AI.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/10 space-y-2">
                <p className="text-sm font-medium">Ready to optimize?</p>
                <p className="text-xs text-primary-foreground/80">Try the headline generator on your latest draft for better SEO performance.</p>
                <button className="mt-2 w-full bg-accent hover:bg-accent/90 text-white py-2 rounded-md text-sm transition-colors">
                  Open Assistant
                </button>
              </div>
              <div className="flex items-center gap-4 text-xs opacity-80">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-400" /> System Online
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-400" /> 12 Suggestions today
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
