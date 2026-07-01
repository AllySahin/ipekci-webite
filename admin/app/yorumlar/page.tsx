'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Trash2, Star, Eye, EyeOff } from 'lucide-react';

interface Comment {
  id: number;
  name: string;
  email: string | null;
  comment: string;
  rating: number;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
}

export default function YorumlarPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all');

  useEffect(() => {
    fetchComments();
  }, [filter]);

  const fetchComments = async () => {
    try {
      const url = filter === 'all' 
        ? '/admin/api/comments' 
        : `/admin/api/comments?status=${filter}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setComments(data);
    } catch (error) {
      console.error('Yorumlar yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleApproval = async (id: number, currentStatus: boolean) => {
    try {
      const comment = comments.find(c => c.id === id);
      if (!comment) return;

      const res = await fetch(`/admin/api/comments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...comment,
          isApproved: !currentStatus
        })
      });

      if (!res.ok) throw new Error('Güncelleme başarısız');
      
      alert(currentStatus ? 'Yorum onayı kaldırıldı!' : 'Yorum onaylandı!');
      fetchComments();
    } catch (error) {
      alert('Bir hata oluştu');
    }
  };

  const deleteComment = async (id: number) => {
    if (!confirm('Bu yorumu silmek istediğinizden emin misiniz?')) return;

    try {
      const res = await fetch(`/admin/api/comments/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error('Silme başarısız');
      
      alert('Yorum silindi!');
      fetchComments();
    } catch (error) {
      alert('Bir hata oluştu');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const pendingCount = comments.filter(c => !c.isApproved).length;
  const approvedCount = comments.filter(c => c.isApproved).length;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Yorumlar</h1>
        <p className="text-gray-600">Müşteri yorumlarını yönetin</p>
      </div>

      {/* Filtreler */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex gap-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Tümü ({comments.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              filter === 'pending'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Onay Bekleyenler ({pendingCount})
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              filter === 'approved'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Onaylananlar ({approvedCount})
          </button>
        </div>
      </div>

      {/* Yorumlar Listesi */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Yükleniyor...</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <p className="text-gray-500 text-lg">Henüz yorum bulunmuyor.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-lg text-gray-900">
                      {comment.name}
                    </h3>
                    {comment.isApproved ? (
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Onaylı
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        Onay Bekliyor
                      </span>
                    )}
                  </div>
                  {comment.email && (
                    <p className="text-sm text-gray-500 mb-2">{comment.email}</p>
                  )}
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < comment.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleApproval(comment.id, comment.isApproved)}
                    className={`p-2 rounded-lg transition-colors ${
                      comment.isApproved
                        ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                        : 'bg-green-100 text-green-600 hover:bg-green-200'
                    }`}
                    title={comment.isApproved ? 'Onayı Kaldır' : 'Onayla'}
                  >
                    {comment.isApproved ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <CheckCircle className="w-5 h-5" />
                    )}
                  </button>
                  <button
                    onClick={() => deleteComment(comment.id)}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <p className="text-gray-700 leading-relaxed mb-3">
                {comment.comment}
              </p>
              
              <p className="text-xs text-gray-400">
                {formatDate(comment.createdAt)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
