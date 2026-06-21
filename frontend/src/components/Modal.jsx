import { FiX } from 'react-icons/fi';
import { createPortal } from 'react-dom';
import '../styles/Modal.css';

const Modal = ({ isOpen, onClose, title, children, onSubmit, submitText = 'Save' }) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close-btn" onClick={onClose}>
            <FiX size={24} />
          </button>
        </div>
        
        <form onSubmit={onSubmit}>
          <div className="modal-body">
            {children}
          </div>
          
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">{submitText}</button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
