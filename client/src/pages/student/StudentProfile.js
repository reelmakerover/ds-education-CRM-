import React from 'react';
import { FiUser, FiMail, FiPhone, FiBook, FiCalendar, FiDollarSign, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

export default function StudentProfile() {
  const { user, student } = useAuth();

  const fees = student?.fees;
  const totalFees = fees?.totalFees || 0;
  const paidAmount = fees?.paidAmount || 0;
  const pendingAmount = fees?.pendingAmount || 0;
  const fillPct = totalFees > 0 ? (paidAmount / totalFees) * 100 : 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-2xl font-bold text-slate-900">My Profile</h1>

      {/* Profile Card */}
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary-600 to-primary-800" />
        <div className="px-6 pb-6">
          <div className="flex items-end gap-4 -mt-10 mb-4">
            <div className="w-20 h-20 rounded-2xl bg-white border-4 border-white shadow-lg flex items-center justify-center text-3xl font-bold text-primary-700">
              {user?.name?.[0]}
            </div>
            <div className="mb-2">
              <h2 className="font-display text-2xl font-bold text-slate-900">{user?.name}</h2>
              <p className="text-primary-600 font-medium">{student?.enrollmentNo}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {icon:FiMail,label:'Email',value:user?.email},
              {icon:FiPhone,label:'Phone',value:student?.phone||'—'},
              {icon:FiBook,label:'Course',value:student?.course?.name||'—'},
              {icon:FiCalendar,label:'Batch',value:student?.batch?.name||'No batch assigned'},
              {icon:FiUser,label:'Parent Name',value:student?.parentName||'—'},
              {icon:FiPhone,label:'Parent Phone',value:student?.parentPhone||'—'},
            ].map(item=>(
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <item.icon className="text-primary-500 flex-shrink-0" size={18}/>
                <div>
                  <div className="text-slate-400 text-xs">{item.label}</div>
                  <div className="text-slate-900 font-medium text-sm">{item.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fee Status */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center"><FiDollarSign className="text-emerald-600" size={20}/></div>
          <div>
            <h3 className="font-semibold text-slate-900">Fee Status</h3>
            <p className="text-slate-500 text-sm">Academic year payment tracking</p>
          </div>
          <div className="ml-auto">
            {pendingAmount === 0 ? (
              <span className="badge bg-emerald-100 text-emerald-700 flex items-center gap-1"><FiCheckCircle size={12}/>Fully Paid</span>
            ) : (
              <span className="badge bg-rose-100 text-rose-700 flex items-center gap-1"><FiAlertCircle size={12}/>Dues Pending</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-5">
          {[
            {label:'Total Fees',value:`₹${totalFees.toLocaleString()}`,color:'text-slate-900'},
            {label:'Paid Amount',value:`₹${paidAmount.toLocaleString()}`,color:'text-emerald-700'},
            {label:'Pending',value:`₹${pendingAmount.toLocaleString()}`,color:pendingAmount>0?'text-rose-700':'text-slate-500'},
          ].map(s=>(
            <div key={s.label} className="text-center p-3 rounded-xl bg-slate-50">
              <div className={`font-display font-bold text-xl ${s.color}`}>{s.value}</div>
              <div className="text-slate-400 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="progress-bar h-3 mb-2">
          <div className="progress-fill" style={{width:`${fillPct}%`}}/>
        </div>
        <div className="flex justify-between text-xs text-slate-400">
          <span>0%</span>
          <span className="font-semibold text-slate-700">{fillPct.toFixed(0)}% paid</span>
          <span>100%</span>
        </div>

        {fees?.installments?.length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <h4 className="font-semibold text-slate-800 text-sm mb-3">Installment Schedule</h4>
            <div className="space-y-2">
              {fees.installments.map((inst, i) => (
                <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${inst.status==='paid'?'bg-emerald-50 border border-emerald-200':'bg-rose-50 border border-rose-200'}`}>
                  <div className="flex items-center gap-2">
                    {inst.status==='paid'?<FiCheckCircle className="text-emerald-600" size={16}/>:<FiAlertCircle className="text-rose-600" size={16}/>}
                    <div>
                      <div className="font-semibold text-sm text-slate-900">Installment {i+1}: ₹{inst.amount?.toLocaleString()}</div>
                      <div className="text-xs text-slate-500">
                        {inst.status==='paid'?`Paid on ${new Date(inst.paidDate).toLocaleDateString('en-IN')}`:`Due: ${inst.dueDate?new Date(inst.dueDate).toLocaleDateString('en-IN'):'—'}`}
                      </div>
                    </div>
                  </div>
                  <span className={`badge text-xs ${inst.status==='paid'?'bg-emerald-100 text-emerald-700':'bg-rose-100 text-rose-700'}`}>{inst.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {pendingAmount > 0 && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
            <strong>💳 Payment Options:</strong> Contact admin for payment. UPI, NEFT, or cash payment accepted. EMI available on request.
          </div>
        )}
      </div>
    </div>
  );
}
