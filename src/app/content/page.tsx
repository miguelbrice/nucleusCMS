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
  Filter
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

const dummyContent = [
  { id: "1", title: "Evolution of Web Standards", author: "Alex Chen", category: "Design", status: "Published", date: "Jan 12, 2025" },
  { id: "2", title: "Why Performance Matters in 2025", author: "Sarah Miller", category: "DevOps", status: "Draft", date: "Jan 10, 2025" },
  { id: "3", title: "The Rise of Edge Computing", author: "Alex Chen", category: "Engineering", status: "Published", date: "Jan 8, 2025" },
  { id: "4", title: "Mastering the Visual Block Editor", author: "Nucleus Team", category: "Guide", status: "Review", date: "Jan 5, 2025" },
  { id: "5", title: "10 SEO Tips for CMS Users", author: "Sarah Miller", category: "Marketing", status: "Published", date: "Jan 1, 2025" },
  { id: "6", title: "Advanced Metadata Management", author: "Nucleus Team", category: "Guide", status: "Draft", date: "Dec 28, 2024" },
];

export default function ContentPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredContent = dummyContent.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              {filteredContent.map((item) => (
                <TableRow key={item.id} className="hover:bg-accent/5 transition-colors group">
                  <TableCell className="font-medium">
                    <div className="flex flex-col">
                      <span className="group-hover:text-accent transition-colors cursor-pointer">{item.title}</span>
                      <span className="text-xs text-muted-foreground font-normal">by {item.author}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-normal border-border/60">
                      {item.category}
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
                  <TableCell className="text-muted-foreground text-sm">{item.date}</TableCell>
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
                        <DropdownMenuItem className="text-destructive flex items-center gap-2 cursor-pointer">
                          <Trash2 size={14} /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredContent.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              No articles found matching your search.
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}