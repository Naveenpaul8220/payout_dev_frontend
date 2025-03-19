sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    "sap/ui/core/BusyIndicator"
], function (Controller, JSONModel, BusyIndicator) {
    "use strict";
    return Controller.extend("payoutdev.controller.balance_adj", {
        onInit: function () {
            var that = this;
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL
            
            var currentYear = new Date().getFullYear();
            that.byId("accountingperiod").setValue(currentYear);
        },

        onExport: function(){
            var oTreeTable = this.byId("balanceadjtable");
            oTreeTable.expandToLevel(2);
            var sTextDownloadConfirm = this.oResourceBundle.getText("DownloadConfirm");
            var sTextBalanceAdjustmentxlsx = this.oResourceBundle.getText("BalanceAdjustmentxlsx");
            var sTextBalanceAdjustments = this.oResourceBundle.getText("BalanceAdjustments");
            var oTable = this.getView().byId("balanceadjtable");
            var oBinding = oTable.getBinding();
            var aSelectedIndices = oTable.getSelectedIndices();
                if (aSelectedIndices.length === 0) {
                    var aData = oBinding.getContexts().map(function(oContext) {
                        return oContext.getObject();
                    });

                    var aData = new sap.ui.model.json.JSONModel(aData);
                    this.getView().setModel(aData,"myData");
                
                    var myDataModel = this.getView().getModel("myData");
                    var myResultsArray = myDataModel.getProperty("/");
                
                    sap.m.MessageBox.show(sTextDownloadConfirm,
                        sap.m.MessageBox.Icon.QUESTION,
                        "Confirmation",
                        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                        function(oAction) {
                            if (oAction === sap.m.MessageBox.Action.YES) {
                                var workBook = XLSX.utils.book_new();
                                var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
                                XLSX.utils.book_append_sheet(workBook, workSheet, sTextBalanceAdjustments);
                                var sFilename = sTextBalanceAdjustmentxlsx;
                                XLSX.writeFile(workBook, sFilename);
                            }
                        }
                    );
                    var oTreeTable = this.byId("balanceadjtable");
                    oTreeTable.collapseAll();
                return;
            }
        },

        onSearch: function () {
            var that = this;
            var PayoutID = that.globalModel.payoutID_Provision;
            var year = that.byId("accountingperiod").getValue();
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/prabalancfinal?PAYOUT_ID=" + PayoutID + "&DATE=" + year,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        var oModelGetBalanceAdj = new JSONModel(data);
                        oModelGetBalanceAdj.setSizeLimit(500);
                        that.getView().setModel(oModelGetBalanceAdj, "oModelGetBalanceAdj");
                    },
                    error: function (e) {
                    },
                });
            });
        },

        onCollapseAll: function () {
            var oTreeTable = this.byId("balanceadjtable");
            oTreeTable.collapseAll();
        },

        onExpandFirstLevel: function () {
            var oTreeTable = this.byId("balanceadjtable");
            oTreeTable.expandToLevel(3);
        },
    });
});