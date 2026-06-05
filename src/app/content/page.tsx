
"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  MoreHorizontal, 
  Edit, 
  ExternalLink, 
  Trash2,
  Filter,
  Loader2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { articleService } from "@/lib/services/article-service";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function ContentPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const articlesQuery = query(collection(db, "articles"), orderBy("updatedAt", "desc"));
  const { data: articles, loading } = useCollection<any>(articlesQuery);

  const filteredContent = articles?.filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleDelete = async (id: string) => {
    try {
      await articleService.deleteArticle(id);
      toast({ title: "Article deleted", description: "The article has been removed from the library." });
    } catch (e) {
      toast({ title: "Error", description: "Failed to delete article.", variant: "destructive" });
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "Just now";
    try {
      return format(timestamp.toDate(), "MMM dd, yyyy");
    } catch (e) {
      return "Unknown date";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-headline font-bold text-primary">Content Library</h1>
            <p className="text-muted-foreground mt-1">Manage and track all your published and draft articles.</p>
          </div>
          <Link href="/editor/new">
            <Button className="bg-primary hover:bg-primary/90 text-white gap-2">
              <Edit size={16} /> New Article
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search articles..." 
              className="pl-10 h-10 border-none shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2 h-10 border-none shadow-sm">
            <Filter size={16} /> Filters
          </Button>
        </div>

        <div className="bg-card rounded-xl shadow-sm overflow-hidden border border-border/40">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow>
                <TableHead className="w-[400px]">Article Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Modified</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <Loader2 className="animate-spin" size={16} /> Loading articles...
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredContent.map((item) => (
                <TableRow key={item.id} className="hover:bg-accent/5 transition-colors group">
                  <TableCell className="font-medium">
                    <div className="flex flex-col">
                      <span className="group-hover:text-accent transition-colors cursor-pointer">{item.title}</span>
                      <span className="text-xs text-muted-foreground font-normal">by {item.authorName || 'Unknown'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-normal border-border/60">
                      {item.category || 'General'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={item.status === "Published" ? "default" : "secondary"}
                      className={`text-[10px] ${item.status === "Published" ? "bg-accent/10 text-accent hover:bg-accent/20 border-accent/20" : ""}`}
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{formatDate(item.updatedAt)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/editor/${item.id}`} className="flex items-center gap-2 cursor-pointer">
                            <Edit size={14} /> Edit Content
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
                          <ExternalLink size={14} /> View Live
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleDelete(item.id)}
                          className="text-destructive flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 size={14} /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!loading && filteredContent.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              No articles found. Start by creating your first post!
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
