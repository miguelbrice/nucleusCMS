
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
  Sparkles,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";

export default function DashboardPage() {
  const articlesQuery = query(collection(db, "articles"), orderBy("updatedAt", "desc"));
  const { data: allArticles, loading } = useCollection<any>(articlesQuery);

  const publishedCount = allArticles?.filter(a => a.status === "Published").length || 0;
  const draftCount = allArticles?.filter(a => a.status === "Draft").length || 0;
  const totalCount = allArticles?.length || 0;

  const stats = [
    { name: "Total Posts", value: totalCount, icon: FileText, change: "Real-time sync" },
    { name: "Published", value: publishedCount, icon: Eye, change: "Live on site" },
    { name: "Active Drafts", value: draftCount, icon: Clock, change: "In progress" },
    { name: "Comments", value: "148", icon: MessageSquare, change: "+12 pending" },
  ];

  const recentArticles = allArticles?.slice(0, 5) || [];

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
                <div className="text-2xl font-bold">{loading ? "..." : stat.value}</div>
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
                <Link href="/content" className="text-sm font-medium text-accent hover:underline flex items-center gap-1">
                  View All <ArrowUpRight size={14} />
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  recentArticles.map((post) => (
                    <div key={post.id} className="flex items-center justify-between border-b border-border/40 pb-4 last:border-0 last:pb-0 group">
                      <div className="space-y-1">
                        <Link href={`/editor/${post.id}`} className="font-medium group-hover:text-accent transition-colors">
                          {post.title}
                        </Link>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge 
                            variant={post.status === "Published" ? "default" : "secondary"} 
                            className={`text-[10px] py-0 h-4 ${post.status === "Published" ? "bg-accent/10 text-accent border-accent/20" : ""}`}
                          >
                            {post.status}
                          </Badge>
                          <span>•</span>
                          <span>{post.category || 'General'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold">{post.status === "Published" ? "Live" : "Editing"}</div>
                        <div className="text-[10px] text-muted-foreground">Status</div>
                      </div>
                    </div>
                  ))
                )}
                {!loading && recentArticles.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No articles yet.</p>
                )}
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
                <Link href="/assistant">
                  <button className="mt-2 w-full bg-accent hover:bg-accent/90 text-white py-2 rounded-md text-sm transition-colors">
                    Open Assistant
                  </button>
                </Link>
              </div>
              <div className="flex items-center gap-4 text-xs opacity-80">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-400" /> System Online
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
