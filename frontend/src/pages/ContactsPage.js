import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../App";
import axios from "axios";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Plus, Trash2 } from "lucide-react";

const ContactsPage = () => {
  const { token, API } = useContext(AuthContext);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: ""
  });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await axios.get(`${API}/contacts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(response.data);
    } catch (error) {
      toast.error("Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/contacts`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Emergency contact added successfully");
      setOpen(false);
      setFormData({ name: "", email: "", phone: "" });
      fetchContacts();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to add contact");
    }
  };

  const handleDelete = async (contactId) => {
    if (!window.confirm("Are you sure you want to delete this contact?")) return;

    try {
      await axios.delete(`${API}/contacts/${contactId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Contact deleted successfully");
      fetchContacts();
    } catch (error) {
      toast.error("Failed to delete contact");
    }
  };

  if (loading) {
    return <Layout><div className="p-8">Loading contacts...</div></Layout>;
  }

  return (
    <Layout>
      <div className="p-8" data-testid="contacts-page">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
              <Users className="text-slate-900" size={40} />
              Emergency Contacts
            </h1>
            <p className="text-slate-600">Manage who receives emergency alerts</p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="btn-add-contact">
                <Plus size={20} className="mr-2" />
                Add Contact
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="add-contact-dialog">
              <DialogHeader>
                <DialogTitle>Add Emergency Contact</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="contact-name">Name</Label>
                  <Input
                    id="contact-name"
                    placeholder="John Doe"
                    className="input-tactical mt-2"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    data-testid="input-contact-name"
                  />
                </div>

                <div>
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="john@example.com"
                    className="input-tactical mt-2"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    data-testid="input-contact-email"
                  />
                </div>

                <div>
                  <Label htmlFor="contact-phone">Phone (Optional)</Label>
                  <Input
                    id="contact-phone"
                    type="tel"
                    placeholder="+1234567890"
                    className="input-tactical mt-2"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    data-testid="input-contact-phone"
                  />
                </div>

                <Button type="submit" className="btn-primary w-full" data-testid="btn-submit-contact">
                  Add Contact
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {contacts.length === 0 ? (
          <div className="card-tactical p-12 text-center">
            <Users className="mx-auto mb-4 text-slate-300" size={64} />
            <p className="text-lg text-slate-600 mb-4">No emergency contacts added yet</p>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="btn-primary">
                  <Plus size={20} className="mr-2" />
                  Add Your First Contact
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contacts.map((contact) => (
              <div key={contact.id} className="card-tactical p-6" data-testid={`contact-${contact.id}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-slate-900 rounded-sm flex items-center justify-center">
                    <Users className="text-white" size={24} />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(contact.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    data-testid={`btn-delete-${contact.id}`}
                  >
                    <Trash2 size={18} />
                  </Button>
                </div>

                <h3 className="text-xl font-bold mb-2">{contact.name}</h3>
                <p className="text-sm text-slate-600 mono mb-1">{contact.email}</p>
                {contact.phone && (
                  <p className="text-sm text-slate-600 mono">{contact.phone}</p>
                )}
                <p className="text-xs text-slate-400 mt-3 mono">
                  Added: {new Date(contact.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ContactsPage;