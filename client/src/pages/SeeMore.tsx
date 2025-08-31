
import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import ContentCard from '@/components/ContentCard';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePaginatedContent } from '@/hooks/useContentQueries';

// Transform database content to display format
const transformContentForCard = (content: any) => {
  try {
    if (!content) return null;
    
    if (content.content_type === "Movie") {
      return {
        id: content.id,
        content_id: content.content_id,
        title: content.title,
        rating: content.movie?.rating_type || "PG-13",
        score: content.movie?.rating?.toString() || "8.0",
        image: content.movie?.thumbnail_url || "",
        year: content.movie?.release_year?.toString() || content.created_at?.split("-")[0],
        description: content.movie?.description || content.description,
        type: "movie",
        content_type: content.content_type,
        genre: content.genre,
        movie: content.movie,
        originalData: content,
      };
    } else if (content.content_type === "Web Series") {
      // Handle both transformed and non-transformed web series
      if (content.seasonNumber && content.web_series?.seasons) {
        const seasonData = content.web_series.seasons[0];
        return {
          id: content.id,
          content_id: content.content_id,
          title: content.title,
          rating: seasonData?.rating_type || "TV-MA",
          score: seasonData?.rating?.toString() || "8.0",
          image: seasonData?.thumbnail_url || "",
          year: seasonData?.release_year?.toString() || content.created_at?.split("-")[0],
          description: seasonData?.season_description || content.description,
          type: "series",
          seasonNumber: content.seasonNumber,
          content_type: content.content_type,
          genre: content.genre,
          web_series: content.web_series,
          originalData: content,
        };
      } else if (content.web_series?.seasons && content.web_series.seasons.length > 0) {
        const seasonData = content.web_series.seasons[0];
        return {
          id: `${content.id}-season-1`,
          content_id: content.content_id,
          title: content.title,
          rating: seasonData?.rating_type || "TV-MA",
          score: seasonData?.rating?.toString() || "8.0",
          image: seasonData?.thumbnail_url || "",
          year: seasonData?.release_year?.toString() || content.created_at?.split("-")[0],
          description: seasonData?.season_description || content.description,
          type: "series",
          seasonNumber: 1,
          content_type: content.content_type,
          genre: content.genre,
          web_series: content.web_series,
          originalData: content,
        };
      }
    } else if (content.content_type === "Show") {
      return {
        id: content.id,
        content_id: content.content_id,
        title: content.title,
        rating: content.show?.rating_type || "TV-PG",
        score: content.show?.rating?.toString() || "8.0",
        image: content.show?.thumbnail_url || "",
        year: content.show?.release_year?.toString() || content.created_at?.split("-")[0],
        description: content.show?.description || content.description,
        type: "show",
        content_type: content.content_type,
        genre: content.genre,
        show: content.show,
        originalData: content,
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error transforming content:', error);
    return null;
  }
};

const SeeMore = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { title, contents } = location.state || { title: 'Content', contents: [] };
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  React.useEffect(() => {
    if (!location.state || !contents || contents.length === 0) {
      navigate('/', { replace: true });
    }
  }, [location.state, contents, navigate]);

  // Sort contents by creation time (newest first)
  const sortedContents = useMemo(() => {
    if (!contents || contents.length === 0) return [];
    return [...contents].sort((a, b) => {
      const aTime = new Date(a.updated_at || a.created_at).getTime();
      const bTime = new Date(b.updated_at || b.created_at).getTime();
      return bTime - aTime;
    });
  }, [contents]);

  // Use pagination hook
  const { data: paginationData, isLoading } = usePaginatedContent(sortedContents, currentPage, pageSize);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const generatePageNumbers = () => {
    if (!paginationData) return [];
    
    const { totalPages, currentPage } = paginationData;
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-20">
          <div className="container mx-auto px-6 py-8">
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <div className="text-lg text-primary">
                  Loading...
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!contents || contents.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="pt-20">
        <div className="container mx-auto px-6 py-8">
          {/* Header with back button */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="text-primary hover:bg-primary/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-extrabold text-white tracking-wide" style={{ fontFamily: 'SF Pro Display, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{title}</h1>
            {paginationData && (
              <span className="text-sm text-gray-400 ml-auto">
                Showing {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, paginationData.totalItems)} of {paginationData.totalItems} results
              </span>
            )}
          </div>

          {/* Content Grid */}
          {paginationData && paginationData.data.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 place-items-center mb-8">
                {paginationData.data.map((content: any, index: number) => {
                  try {
                    const transformedContent = transformContentForCard(content);
                    if (!transformedContent || !transformedContent.id) {
                      console.warn('Invalid transformed content:', content);
                      return null;
                    }
                    return (
                      <div key={`${transformedContent.id}-${index}`} className="w-full max-w-[300px] flex justify-center">
                        <ContentCard {...transformedContent} />
                      </div>
                    );
                  } catch (error) {
                    console.error('Error transforming content:', error, content);
                    return null;
                  }
                })}
              </div>

              {/* Pagination Controls */}
              {paginationData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  {/* Previous button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="border-primary/30 text-primary hover:bg-primary/10"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  {/* Page numbers */}
                  {generatePageNumbers().map((pageNum) => (
                    <Button
                      key={pageNum}
                      variant={pageNum === currentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(pageNum)}
                      className={
                        pageNum === currentPage
                          ? "bg-primary text-white"
                          : "border-primary/30 text-primary hover:bg-primary/10"
                      }
                    >
                      {pageNum}
                    </Button>
                  ))}

                  {/* Next button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === paginationData.totalPages}
                    className="border-primary/30 text-primary hover:bg-primary/10"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-lg text-gray-400">No content available in this section.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SeeMore;
