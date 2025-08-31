import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import HeroSlider from '@/components/HeroSlider';
import HorizontalSection from '@/components/HorizontalSection';
import Footer from '@/components/Footer';
import { Skeleton } from '@/components/ui/skeleton';
import { useAllContent, useContentByFeature, useContentByGenre } from '@/hooks/useContentQueries';
import { Loader2 } from 'lucide-react';

const TvShows = () => {
  const navigate = useNavigate();

  // Fetch all content
  const { data: allContent } = useAllContent();

  // Fetch content by features for shows
  const { data: heroContent, isLoading: heroLoading } = useContentByFeature('Home Hero');
  const { data: newReleaseContent, isLoading: newReleaseLoading } = useContentByFeature('Home New Release');
  const { data: popularContent, isLoading: popularLoading } = useContentByFeature('Home Popular');
  const { data: entertainmentContent, isLoading: entertainmentLoading } = useContentByFeature('Entertainment');
  const { data: fictionalContent, isLoading: fictionalLoading } = useContentByFeature('Fictional');

  // Fetch content by genre
  const { data: dramaContent, isLoading: dramaLoading } = useContentByGenre('Drama');

  // Transform show content for display
  const transformShowContent = (content: any) => {
    return {
      id: content.id,
      content_id: content.content_id || content.show?.content_id || content.show?.id,
      title: content.title || content.show?.title,
      rating: content.show?.rating_type || 'TV-PG',
      score: content.show?.rating?.toString() || '8.0',
      image: content.show?.thumbnail_url || '',
      year: content.show?.release_year?.toString() || content.created_at?.split('-')[0],
      description: content.show?.description || content.description,
      type: 'show',
      videoUrl: content.show?.trailer_url,
      originalData: content,
      // Add essential fields for details page
      content_type: 'Show',
      show: content.show,
      genre: content.genre
    };
  };

  // Get shows from all content with specific feature
  const getShowsByFeature = (feature: string) => {
    if (!allContent?.shows) return [];

    return allContent.shows
      .filter(content => 
        content.content_type === 'Show' && 
        content.show?.feature_in?.includes(feature)
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 15)
      .map(transformShowContent);
  };

  const transformToShows = (contentArray: any[] | undefined) => {
    if (!contentArray) return [];
    return contentArray
      .filter(content => content.content_type === 'Show')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 15)
      .map(transformShowContent);
  };

  const getShowsFromContent = (contentArray: any[] | undefined) => {
    if (!contentArray) return [];

    return contentArray
      .filter(content => content.content_type === 'Show')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 15)
      .map(transformShowContent);
  };


  // Get shows for hero - using Type Hero feature from all content, latest 5
  const heroShows = getShowsByFeature('Type Hero').slice(0, 5);

  // Get shows from specific content arrays (for drama section)


  const sections = [
    {
      title: "New Release",
      contents: getShowsByFeature("Home New Release"),
    },
    { 
      title: "Popular", 
      contents: getShowsByFeature("Type Popular") 
    },
    {
      title: "Entertainment", 
      contents: getShowsByFeature("Entertainment"),
    },
    { 
      title: "Fictional", 
      contents: getShowsByFeature("Fictional") 
    },
    { title: "Drama", contents: getShowsFromContent(dramaContent || []) },
  ].filter(section => section.contents && section.contents.length > 0);

  console.log('Show page data:', {
    allContent: allContent?.shows?.length || 0,
    heroShows: heroShows.length,
    sections: sections.map(s => ({ title: s.title, count: s.contents.length }))
  });

  // Skeleton component for loading sections
  const SectionSkeleton = () => (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="flex space-x-4 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex-shrink-0">
            <Skeleton className="h-64 w-44 rounded-lg" />
            <Skeleton className="h-4 w-32 mt-2" />
            <Skeleton className="h-3 w-24 mt-1" />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <div className="w-full">
        {heroLoading ? (
          <div className="h-96 bg-muted animate-pulse" />
        ) : (
          heroShows.length > 0 && (
            <HeroSlider contents={heroShows} />
          )
        )}
      </div>

      {/* Content Sections */}
      <div className="container mx-auto px-6 py-8 space-y-8 min-h-[80vh]">
        {/* New Release Section */}
        {newReleaseLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "New Release") && (
            <HorizontalSection
              key="New Release"
              title="New Release"
              contents={sections.find(s => s.title === "New Release")!.contents}
              onSeeMore={() => {
                const section = sections.find(s => s.title === "New Release");
                const filteredContents = section!.contents.map(content => content.originalData || content);
                navigate("/see-more", { 
                  state: { 
                    title: "New Release Shows", 
                    contents: filteredContents.length > 0 ? filteredContents : allContent?.shows || []
                  } 
                });
              }}
              limitCards={true}
            />
          )
        )}

        {/* Popular Section */}
        {popularLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Popular") && (
            <HorizontalSection
              key="Popular"
              title="Popular"
              contents={sections.find(s => s.title === "Popular")!.contents}
              onSeeMore={() => {
                const section = sections.find(s => s.title === "Popular");
                const filteredContents = section!.contents.map(content => content.originalData || content);
                navigate("/see-more", { 
                  state: { 
                    title: "Popular Shows", 
                    contents: filteredContents.length > 0 ? filteredContents : allContent?.shows || []
                  } 
                });
              }}
              limitCards={true}
            />
          )
        )}

        {/* Entertainment Section */}
        {entertainmentLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Entertainment") && (
            <HorizontalSection
              key="Entertainment"
              title="Entertainment"
              contents={sections.find(s => s.title === "Entertainment")!.contents}
              onSeeMore={() => {
                const section = sections.find(s => s.title === "Entertainment");
                const filteredContents = section!.contents.map(content => content.originalData || content);
                navigate("/see-more", { 
                  state: { 
                    title: "Entertainment Shows", 
                    contents: filteredContents.length > 0 ? filteredContents : allContent?.shows || []
                  } 
                });
              }}
              limitCards={true}
            />
          )
        )}

        {/* Fictional Section */}
        {fictionalLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Fictional") && (
            <HorizontalSection
              key="Fictional"
              title="Fictional"
              contents={sections.find(s => s.title === "Fictional")!.contents}
              onSeeMore={() => {
                const section = sections.find(s => s.title === "Fictional");
                const filteredContents = section!.contents.map(content => content.originalData || content);
                navigate("/see-more", { 
                  state: { 
                    title: "Fictional Shows", 
                    contents: filteredContents.length > 0 ? filteredContents : allContent?.shows || []
                  } 
                });
              }}
              limitCards={true}
            />
          )
        )}

        {/* Drama Section */}
        {dramaLoading ? (
          <SectionSkeleton />
        ) : (
          sections.find(s => s.title === "Drama") && (
            <HorizontalSection
              key="Drama"
              title="Drama"
              contents={sections.find(s => s.title === "Drama")!.contents}
              onSeeMore={() => {
                const section = sections.find(s => s.title === "Drama");
                const filteredContents = section!.contents.map(content => content.originalData || content);
                navigate("/see-more", { 
                  state: { 
                    title: "Drama Shows", 
                    contents: filteredContents.length > 0 ? filteredContents : allContent?.shows || []
                  } 
                });
              }}
              limitCards={true}
            />
          )
        )}

        {sections.every(section => section.contents.length === 0) && 
         !newReleaseLoading && !popularLoading && !entertainmentLoading && !fictionalLoading && !dramaLoading && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-foreground mb-4">No Shows Available</h2>
            <p className="text-muted-foreground">Check back later for new show content.</p>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default TvShows;