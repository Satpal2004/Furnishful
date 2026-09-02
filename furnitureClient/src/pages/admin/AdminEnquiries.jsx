import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  RefreshCw,
  Mail,
  Phone,
  User,
  Calendar,
  MessageSquare,
  X,
  XCircle,
  Check,
  Clock,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Filter,
} from "lucide-react";

import { getContactEnquiries, updateContactEnquiry } from "../../services/api";
import { useAuth } from "../../context/useAuth";

const STATUS_OPTIONS = [
  {
    value: "New",
    label: "New",
    icon: Clock,
  },
  {
    value: "Read",
    label: "Read",
    icon: Eye,
  },
  {
    value: "Replied",
    label: "Replied",
    icon: Mail,
  },
  {
    value: "Closed",
    label: "Closed",
    icon: Check,
  },
];

const AdminEnquiries = () => {
  const { token } = useAuth();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const requestIdRef = useRef(0);

  /*
  ============================================================
  FETCH ENQUIRIES (shared core)
  ============================================================
  No setState call happens before the first `await`, so this
  is safe to call directly from an effect body — nothing runs
  synchronously during the effect itself.
  ============================================================
  */
  const fetchEnquiriesCore = useCallback(
    async (requestId) => {
      try {
        const data = await getContactEnquiries(token);
        if (requestId !== requestIdRef.current) return;

        let enquiryData = [];

        if (Array.isArray(data)) {
          enquiryData = data;
        } else if (Array.isArray(data?.enquiries)) {
          enquiryData = data.enquiries;
        } else if (Array.isArray(data?.data)) {
          enquiryData = data.data;
        }

        setEnquiries(enquiryData);
        setError("");
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        console.error("Fetch enquiries error:", err);
        setError(err.message || "Failed to fetch enquiries");
      }
    },
    [token]
  );

  useEffect(() => {
    if (!token) return;

    const requestId = ++requestIdRef.current;

    fetchEnquiriesCore(requestId).finally(() => {
      if (requestId === requestIdRef.current) setLoading(false);
    });
  }, [token, fetchEnquiriesCore]);

  const handleRefresh = async () => {
    if (!token) return;

    const requestId = ++requestIdRef.current;
    setRefreshing(true);

    try {
      await fetchEnquiriesCore(requestId);
    } finally {
      if (requestId === requestIdRef.current) setRefreshing(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * Status helpers
   * ---------------------------------------------------------
   */
  const getStatus = (enquiry) => {
    const rawStatus =
      enquiry?.status ||
      enquiry?.enquiryStatus ||
      enquiry?.state ||
      "New";

    const status = String(rawStatus)
      .trim()
      .toLowerCase();

    switch (status) {
      case "new":
        return "New";

      case "read":
        return "Read";

      case "replied":
        return "Replied";

      case "closed":
        return "Closed";

      default:
        return "New";
    }
  };

  const formatStatus = (status) => {
    switch (status) {
      case "New":
        return "New";

      case "Read":
        return "Read";

      case "Replied":
        return "Replied";

      case "Closed":
        return "Closed";

      default:
        return "New";
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Read":
        return "bg-[#411900]/8 text-[#411900]";

      case "Replied":
        return "bg-[#411900]/15 text-[#411900]";

      case "Closed":
        return "bg-[#411900] text-[#f0ddbc]";

      case "New":
      default:
        return "border border-[#411900]/25 text-[#411900]";
    }
  };

  /*
   * ---------------------------------------------------------
   * Filter + search
   * ---------------------------------------------------------
   */
  const filteredEnquiries = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return enquiries.filter((enquiry) => {
      const status = getStatus(enquiry);

      const matchesStatus =
        statusFilter === "all" || status === statusFilter;

      const matchesSearch =
        !searchTerm ||
        [
          enquiry?.name,
          enquiry?.email,
          enquiry?.phone,
          enquiry?.subject,
          enquiry?.message,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchTerm)
          );

      return matchesStatus && matchesSearch;
    });
  }, [enquiries, search, statusFilter]);

  /*
   * ---------------------------------------------------------
   * Pagination — clamped at render time, no effect needed
   * ---------------------------------------------------------
   */
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEnquiries.length / itemsPerPage)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedEnquiries = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * itemsPerPage;

    return filteredEnquiries.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredEnquiries, safeCurrentPage]);

  /*
   * ---------------------------------------------------------
   * Update enquiry status
   * ---------------------------------------------------------
   */
  const handleStatusUpdate = async (id, status) => {
    if (!id || !token) {
      return;
    }

    try {
      setUpdatingId(id);
      setError("");

      const updated =
        await updateContactEnquiry(
          token,
          id,
          { status }
        );

      const updatedEnquiry =
        updated?.enquiry ||
        updated?.data ||
        updated;

      setEnquiries((prev) =>
        prev.map((item) => {
          const itemId =
            item?._id ||
            item?.id;

          if (
            String(itemId) !==
            String(id)
          ) {
            return item;
          }

          return {
            ...item,

            ...(updatedEnquiry &&
              typeof updatedEnquiry === "object"
              ? updatedEnquiry
              : {}),

            status,
          };
        })
      );

      setSelectedEnquiry((prev) => {
        if (!prev) {
          return prev;
        }

        const selectedId =
          prev?._id ||
          prev?.id;

        if (
          String(selectedId) !==
          String(id)
        ) {
          return prev;
        }

        return {
          ...prev,

          ...(updatedEnquiry &&
            typeof updatedEnquiry === "object"
            ? updatedEnquiry
            : {}),

          status,
        };
      });

    } catch (err) {
      console.error(
        "Update enquiry error:",
        err
      );

      setError(
        err.message ||
        "Failed to update enquiry"
      );

    } finally {
      setUpdatingId(null);
    }
  };
  /*
   * ---------------------------------------------------------
   * Date formatter
   * ---------------------------------------------------------
   */
  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "N/A";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "N/A";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /*
   * ---------------------------------------------------------
   * Statistics
   * ---------------------------------------------------------
   */
  const stats = useMemo(() => {
    const newCount = enquiries.filter(
      (item) => getStatus(item) === "New"
    ).length;

    const readCount = enquiries.filter(
      (item) => getStatus(item) === "Read"
    ).length;

    const repliedCount = enquiries.filter(
      (item) => getStatus(item) === "Replied"
    ).length;

    const closedCount = enquiries.filter(
      (item) => getStatus(item) === "Closed"
    ).length;

    return {
      total: enquiries.length,
      new: newCount,
      read: readCount,
      replied: repliedCount,
      closed: closedCount,
    };
  }, [enquiries]);

  /*
   * ---------------------------------------------------------
   * Loading state
   * ---------------------------------------------------------
   */
  if (loading) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">
        <div className="max-w-6xl mx-auto animate-pulse">
          <div className="h-3 w-24 bg-[#411900]/10 mb-6 rounded" />
          <div className="h-20 md:h-28 w-72 md:w-96 bg-[#411900]/10 rounded" />

          <div className="mt-14 grid grid-cols-4 border-t border-[#411900]/10">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-24 border-r border-[#411900]/10 last:border-r-0"
              />
            ))}
          </div>

          <div className="mt-10 h-12 bg-[#411900]/10 rounded" />

          <div className="mt-6 space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="h-14 bg-[#411900]/10 rounded" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  /*
   * ---------------------------------------------------------
   * Main UI
   * ---------------------------------------------------------
   */
  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <header className="mb-16 md:mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
                Customer relations
              </p>

              <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
                Customer
                <br />
                <span className="italic">enquiries.</span>
              </h1>

              <p className="max-w-md mt-7 text-sm leading-relaxed opacity-65">
                Manage enquiries and messages received from your customers.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.15em] opacity-55 hover:opacity-100 transition-opacity self-start md:self-auto disabled:opacity-40"
            >
              <RefreshCw
                size={15}
                strokeWidth={1.3}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div className="mb-10 border border-red-900/15 bg-red-900/5 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <XCircle size={17} strokeWidth={1.3} className="shrink-0" />
              <p className="text-sm">{error}</p>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="opacity-55 hover:opacity-100 transition-opacity shrink-0"
            >
              <X size={16} strokeWidth={1.3} />
            </button>
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-4 border-t border-[#411900]/15 mb-10">

          <StatBlock
            label="Total enquiries"
            value={stats.total}
            icon={MessageSquare}
          />

          <StatBlock
            label="New"
            value={stats.new}
            icon={Clock}
          />

          <StatBlock
            label="Replied"
            value={stats.replied}
            icon={Mail}
          />

          <StatBlock
            label="Closed"
            value={stats.closed}
            icon={Check}
            highlight
          />

        </div>

        {/* SEARCH + FILTER */}
        <div className="border-b border-[#411900]/15 pb-8 mb-10">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="relative flex-1">
              <Search
                size={16}
                strokeWidth={1.3}
                className="absolute left-0 top-1/2 -translate-y-1/2 opacity-40"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, email, phone, subject or message..."
                className="w-full pl-7 pr-4 py-2 bg-transparent border-b border-[#411900]/20 outline-none focus:border-[#411900] transition-colors text-sm placeholder:opacity-40"
              />
            </div>

            <div className="relative lg:w-56">
              <Filter
                size={15}
                strokeWidth={1.3}
                className="absolute left-0 top-1/2 -translate-y-1/2 opacity-40"
              />

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full appearance-none pl-7 pr-6 py-2 bg-transparent border-b border-[#411900]/20 outline-none focus:border-[#411900] transition-colors text-sm"
              >
                <option value="all">
                  All statuses
                </option>

                <option value="New">
                  New
                </option>

                <option value="Read">
                  Read
                </option>

                <option value="Replied">
                  Replied
                </option>

                <option value="Closed">
                  Closed
                </option>
              </select>

              <ChevronDown
                size={14}
                strokeWidth={1.3}
                className="absolute right-0 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-215">
            <thead>
              <tr className="border-b border-[#411900]/15">
                <th className="text-left py-4 pr-4 text-[10px] uppercase tracking-[0.2em] opacity-45 font-normal">
                  Customer
                </th>
                <th className="text-left py-4 pr-4 text-[10px] uppercase tracking-[0.2em] opacity-45 font-normal">
                  Contact
                </th>
                <th className="text-left py-4 pr-4 text-[10px] uppercase tracking-[0.2em] opacity-45 font-normal">
                  Subject
                </th>
                <th className="text-left py-4 pr-4 text-[10px] uppercase tracking-[0.2em] opacity-45 font-normal">
                  Date
                </th>
                <th className="text-left py-4 pr-4 text-[10px] uppercase tracking-[0.2em] opacity-45 font-normal">
                  Status
                </th>
                <th className="text-right py-4 text-[10px] uppercase tracking-[0.2em] opacity-45 font-normal">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedEnquiries.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-20 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full border border-[#411900]/20 flex items-center justify-center mb-6">
                        <MessageSquare size={26} strokeWidth={1.3} />
                      </div>

                      <p className="text-xs uppercase tracking-[0.2em] opacity-45 mb-3">
                        No enquiries found
                      </p>

                      <p className="text-sm opacity-55">
                        Try changing your search or filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedEnquiries.map((enquiry) => {
                  const id = enquiry?._id || enquiry?.id;
                  const status = getStatus(enquiry);

                  return (
                    <tr
                      key={id}
                      className="border-b border-[#411900]/10 hover:bg-[#411900]/5 transition-colors"
                    >
                      <td className="py-5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full border border-[#411900]/20 flex items-center justify-center shrink-0">
                            <User size={15} strokeWidth={1.3} />
                          </div>

                          <div>
                            <p className="text-sm">
                              {enquiry?.name || "Unknown user"}
                            </p>
                            <p className="text-xs opacity-40 mt-0.5">
                              #{String(id || "").slice(-8)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-5 pr-4">
                        <div className="space-y-1">
                          {enquiry?.email && (
                            <div className="flex items-center gap-2 text-xs opacity-65">
                              <Mail size={13} strokeWidth={1.3} />
                              <span>{enquiry.email}</span>
                            </div>
                          )}

                          {enquiry?.phone && (
                            <div className="flex items-center gap-2 text-xs opacity-65">
                              <Phone size={13} strokeWidth={1.3} />
                              <span>{enquiry.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-5 pr-4">
                        <div className="max-w-60">
                          <p className="text-sm truncate">
                            {enquiry?.subject || "General enquiry"}
                          </p>
                          <p className="text-xs opacity-45 mt-1 truncate">
                            {enquiry?.message || "No message"}
                          </p>
                        </div>
                      </td>

                      <td className="py-5 pr-4">
                        <div className="flex items-center gap-2 text-xs opacity-55">
                          <Calendar size={14} strokeWidth={1.3} />
                          <span>
                            {formatDate(
                              enquiry?.createdAt ||
                              enquiry?.created_at ||
                              enquiry?.date
                            )}
                          </span>
                        </div>
                      </td>

                      <td className="py-5 pr-4">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1.5 text-[10px] uppercase tracking-widest ${getStatusStyle(
                            status
                          )}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {formatStatus(status)}
                        </span>
                      </td>

                      <td className="py-5">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(enquiry)}
                            className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] opacity-55 hover:opacity-100 transition-opacity"
                          >
                            <Eye size={14} strokeWidth={1.3} />
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {filteredEnquiries.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-6 mt-2 border-t border-[#411900]/10">
            <p className="text-xs uppercase tracking-[0.15em] opacity-45">
              Showing {(safeCurrentPage - 1) * itemsPerPage + 1}–
              {Math.min(safeCurrentPage * itemsPerPage, filteredEnquiries.length)}{" "}
              of {filteredEnquiries.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeCurrentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="w-8 h-8 flex items-center justify-center border border-[#411900]/20 hover:bg-[#411900]/5 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                <ChevronLeft size={16} strokeWidth={1.3} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .slice(Math.max(0, safeCurrentPage - 3), safeCurrentPage + 2)
                .map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 flex items-center justify-center text-xs transition-colors ${safeCurrentPage === page
                      ? "bg-[#411900] text-[#f0ddbc]"
                      : "border border-[#411900]/20 hover:bg-[#411900]/5"
                      }`}
                  >
                    {page}
                  </button>
                ))}

              <button
                type="button"
                disabled={safeCurrentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="w-8 h-8 flex items-center justify-center border border-[#411900]/20 hover:bg-[#411900]/5 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                <ChevronRight size={16} strokeWidth={1.3} />
              </button>
            </div>
          </div>
        )}

        {/* ENQUIRY DETAILS MODAL */}
        {selectedEnquiry && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1a0900]/60 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedEnquiry(null);
              }
            }}
          >
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#f0ddbc] text-[#411900] border border-[#411900]/20">
              <div className="flex items-center justify-between px-6 py-6 border-b border-[#411900]/15">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] opacity-45 mb-2">
                    Enquiry details
                  </p>
                  <h2 className="text-2xl font-light tracking-[-0.02em]">
                    Review &amp; respond
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="opacity-55 hover:opacity-100 transition-opacity"
                >
                  <X size={20} strokeWidth={1.3} />
                </button>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full border border-[#411900]/20 flex items-center justify-center">
                    <User size={20} strokeWidth={1.3} />
                  </div>

                  <div>
                    <h3 className="text-lg">
                      {selectedEnquiry?.name || "Unknown user"}
                    </h3>
                    <p className="text-xs opacity-45 mt-1">
                      Customer enquiry
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 pb-8 border-b border-[#411900]/10">
                  <div>
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] opacity-45 mb-2">
                      <Mail size={13} strokeWidth={1.3} />
                      Email
                    </div>
                    <p className="text-sm break-all">
                      {selectedEnquiry?.email || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] opacity-45 mb-2">
                      <Phone size={13} strokeWidth={1.3} />
                      Phone
                    </div>
                    <p className="text-sm">
                      {selectedEnquiry?.phone || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-45 mb-3">
                    Subject
                  </p>
                  <p className="text-sm">
                    {selectedEnquiry?.subject || "General enquiry"}
                  </p>
                </div>

                <div className="mb-8">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-45 mb-3">
                    Message
                  </p>
                  <div className="border border-[#411900]/15 p-4">
                    <p className="text-sm whitespace-pre-wrap leading-relaxed opacity-80">
                      {selectedEnquiry?.message || "No message provided."}
                    </p>
                  </div>
                </div>

                <div className="mb-8">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-45 mb-3">
                    Received
                  </p>
                  <div className="flex items-center gap-2 text-sm opacity-65">
                    <Calendar size={15} strokeWidth={1.3} />
                    {formatDate(
                      selectedEnquiry?.createdAt ||
                      selectedEnquiry?.created_at ||
                      selectedEnquiry?.date
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-45 mb-4">
                    Update status
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {STATUS_OPTIONS.map(({ value, label, icon: Icon }) => {
                      const activeId =
                        selectedEnquiry?._id || selectedEnquiry?.id;
                      const isCurrent = getStatus(selectedEnquiry) === value;
                      const isUpdating = updatingId === activeId;

                      return (
                        <button
                          key={value}
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusUpdate(activeId, value)}
                          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-widest border transition-colors disabled:opacity-40 ${isCurrent
                            ? "bg-[#411900] text-[#f0ddbc] border-[#411900]"
                            : "border-[#411900]/25 hover:bg-[#411900]/5"
                            }`}
                        >
                          <Icon size={14} strokeWidth={1.3} />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="px-6 py-5 border-t border-[#411900]/15 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="group inline-flex items-center gap-3 border-b border-[#411900] pb-1 text-xs uppercase tracking-[0.15em]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

/*
================================================================
STAT BLOCK
================================================================
*/
const StatBlock = ({ label, value, icon: Icon, highlight = false }) => {
  return (
    <div className="border-r border-[#411900]/15 last:border-r-0 py-7 px-3 sm:px-6">
      <div className="flex items-center justify-between mb-4 sm:mb-5">
        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.15em] sm:tracking-[0.2em] opacity-45">
          {label}
        </p>

        <div
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 ${highlight
            ? "bg-[#411900] text-[#f0ddbc]"
            : "border border-[#411900]/20 text-[#411900]/70"
            }`}
        >
          <Icon size={14} strokeWidth={1.3} />
        </div>
      </div>

      <p className="text-2xl sm:text-3xl md:text-4xl font-light tracking-[-0.03em]">
        {value}
      </p>
    </div>
  );
};

export default AdminEnquiries;