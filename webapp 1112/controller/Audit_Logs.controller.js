sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    "sap/ui/core/BusyIndicator",
    'sap/ui/core/library',
    "payoutdev/model/formatter",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
	'sap/m/MessageBox',
    
], function (Controller, JSONModel, BusyIndicator, coreLibrary, formatter, Filter, FilterOperator, MessageBox) {
    "use strict";
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.Audit_Logs", {
		formatter: formatter,
/**
 * Initializes the component.
 *
 * @function
 * @private
 */
        onInit: function () {
			this.CurrentPage = 0;
    this.PageSize = 100; // Assuming each page contains 100 records
    this.getView().setModel(new JSONModel({
        currentRange: "Showing: 1 to 100"
    }), "oView");
			 // Set up a global model and attach it to the view
			 this.globalModel = this.getOwnerComponent().getModel("globalModel");
			 var oModel = new JSONModel(this.globalModel);
			 oModel.setSizeLimit(500);
			 this.getView().setModel(oModel, "oModel");
		 
			 // Set the URL from the global model
			 this.URL = this.globalModel.URL;
           this.onLoadLogs(); 
		   
        },

		onNextPage: function() {
			this.CurrentPage += this.PageSize;
			this.fetchData();
			this.getView().byId("idBtnBackFetch").setEnabled(true);
		},
		
		onBackPage: function() {
			if (this.CurrentPage >= this.PageSize) {
				this.CurrentPage -= this.PageSize;
				this.fetchData();
			}
			if (this.CurrentPage < this.PageSize) {
				this.getView().byId("idBtnBackFetch").setEnabled(false);
			}
		},
		fetchData: function() {
			var that = this;
			BusyIndicator.show(0);
			jQuery.ajax({
				type: "GET",
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: "application/json",
				url: that.URL + `/getAuditLogsPayout?PAGE=${that.CurrentPage}`,
				dataType: "json",
				async: true,
				success: function(data) {
					data.data.map(element =>{
						// if (element.CREATED_AT) {
						// 	let datearray = element.CREATED_AT.split(" ")[0];
						// 	datearray = datearray.split("-")
						// 	datearray = datearray[1] + "-" + datearray[2] + "-" + datearray[0];
						// 	element.CREATED_AT = datearray;
						// }
						if (element.NEW_VALUE == "" || element.NEW_VALUE == null) {
							element.NEW_VALUE = "N/A"
						}
						if (element.OLD_VALUE == "" ||  element.OLD_VALUE == null) {
							element.OLD_VALUE = "N/A"
						}
					})
					BusyIndicator.hide();
					if (data.data.length < 100) {
						that.getView().byId("idBtnNextFetch").setEnabled(false);
					} else {
						that.getView().byId("idBtnNextFetch").setEnabled(true);
					}
					let oModelLogs = new JSONModel(data.data);
					oModelLogs.setSizeLimit(999999);
					that.getView().setModel(oModelLogs, "oModelLogs");
					var startRecord = that.CurrentPage + 1;
					var endRecord = that.CurrentPage + data.data.length;
					that.getView().getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord);
		
				   
				},
				error: function(e) {
					BusyIndicator.hide();
					console.log("error: " + e);
				},
			});
		},

        onLoadLogs: function(){
			let that = this;
			BusyIndicator.show(0);
			jQuery.ajax({
				type: "GET",
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: "application/json",
				url: that.URL + `/getAuditLogsPayout?PAGE=${that.CurrentPage}`,
				dataType: "json",
				success: function (data) {
					data.data.map(element =>{
						if (element.CREATED_AT) {
							// let datearray = element.CREATED_AT.split(" ")[0];
							// datearray = datearray.split("-")
							// datearray = datearray[1] + "-" + datearray[2] + "-" + datearray[0];
							// element.CREATED_AT = datearray;
							// Create a new Date object from the string
const date = new Date(element.CREATED_AT);

// Format the date as YYYY-MM-DD HH:mm:ss
element.CREATED_AT = date.toISOString().slice(0, 19).replace('T', ' ');
						}
						if (element.NEW_VALUE == "" || element.NEW_VALUE == null) {
							element.NEW_VALUE = "N/A"
						}
						if (element.OLD_VALUE == "" ||  element.OLD_VALUE == null) {
							element.OLD_VALUE = "N/A"
						}
					})
					BusyIndicator.hide();
					let oModelLogs = new JSONModel(data.data);
					oModelLogs.setSizeLimit(999999);
					that.getView().setModel(oModelLogs, "oModelLogs");
                   // console.log("oModelLogs", oModelLogs);
				},
				error: function (e) {
					BusyIndicator.hide();
					console.log("error", e);
				},
			});
		},

		onPressRefresh: function(){
			this.onLoadLogs();
		},

		onSearch: function(){
			var StartDate = this.byId("idIssueDate1").getValue();
			// Date formatting logic when StartDate are present
			if (StartDate !== "") {
				StartDate = StartDate.toString();
				const myArray = StartDate.split(' - ');
				const accounting_start_date = myArray[0].toString()
				var dataArray = accounting_start_date.split('/');
				var Start_date_format = dataArray[2] + '-' + dataArray[0] + '-' + dataArray[1];
				const accounting_end_date = myArray[1].toString()
				var dataArray = accounting_end_date.split('/');
				var End_date_format = dataArray[2] + '-' + dataArray[0] + '-' + dataArray[1];

				let that = this;
			BusyIndicator.show(0);
			jQuery.ajax({
				type: "GET",
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: "application/json",
				url: that.URL + `/getAuditLogsPayout?PAGE=100&FROM=${Start_date_format}&TO=${End_date_format}`,
				dataType: "json",
				success: function (data) {
					that.createddatefilter=data.data;
					data.data.map(element =>{
						if (element.CREATED_AT) {
							// let datearray = element.CREATED_AT.split(" ")[0];
							// datearray = datearray.split("-")
							// datearray = datearray[1] + "-" + datearray[2] + "-" + datearray[0];
							// element.CREATED_AT = datearray;
							// Create a new Date object from the string
const date = new Date(element.CREATED_AT);

// Format the date as YYYY-MM-DD HH:mm:ss
element.CREATED_AT = date.toISOString().slice(0, 19).replace('T', ' ');
						}
						if (element.NEW_VALUE == "" || element.NEW_VALUE == null) {
							element.NEW_VALUE = "N/A"
						}
						if (element.OLD_VALUE == "" ||  element.OLD_VALUE == null) {
							element.OLD_VALUE = "N/A"
						}
					})
					BusyIndicator.hide();
					let oModelLogs = new JSONModel(data.data);
					oModelLogs.setSizeLimit(999999);
					that.getView().setModel(oModelLogs, "oModelLogs");
                   // console.log("oModelLogs", oModelLogs);
				},
				error: function (e) {
					BusyIndicator.hide();
					console.log("error", e);
				},
			});
			}
			// if (!StartDate) {
			// 	var Startdate = {};
			// } else {
			// 	var Startdate = new Filter("CREATED_AT", FilterOperator.BT, Start_date_format, End_date_format);
			// }

			// // Create an array of filters
			// var oFilter = [Startdate];
			// // Update list binding
			// var oList = this.byId("auditlogs");
			// var oBinding = oList.getBinding("rows");
			// oBinding.filter(oFilter, "Application");
			
		},

		onSearchField: function(oEvent){
			// add filter for search
			var aFilters = [];
			var sQuery = oEvent.getSource().getValue();
			if (sQuery && sQuery.length > 0) {
				// Create filters for each column you want to search
				var aColumnFilters = [
					new sap.ui.model.Filter("REQUEST_MODE", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("DESCRIPTION", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("CREATED_BY", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("CREATED_AT", sap.ui.model.FilterOperator.Contains, sQuery)
					// Add more filters for additional columns as needed
				];
			
				// Combine the filters with an OR operator
				var oCombinedFilter = new sap.ui.model.Filter({
					filters: aColumnFilters,
					and: false
				});
				
				aFilters.push(oCombinedFilter);
			}
			
			// Update list binding
			var oList = this.byId("auditlogs");
			var oBinding = oList.getBinding("rows");
			oBinding.filter(aFilters, "Application");
			},

		onPressExport: function () {
			// Get the table and its binding
	// 		var oTable = this.getView().byId("auditlogs");
	// 		var oBinding = oTable.getBinding();
    
    // // Get the indices of selected rows
    // var aSelectedIndices = oTable.getSelectedIndices();
			// console.log("this.createddatefilter", this.createddatefilter);
			// Check if no rows are selected
			if (this.createddatefilter) {
				// Extract all data from the binding
				// var aData = oBinding.getContexts().map(function (oContext) {
				// 	return oContext.getObject();
				// });
		
				// Create a JSON model with the retrieved data
				var aDataModel = new sap.ui.model.json.JSONModel(this.createddatefilter);
				this.getView().setModel(aDataModel, "myData");
		
				// Get the data from the model
				var myDataModel = this.getView().getModel("myData");
				var myResultsArray = myDataModel.getProperty("/");
		
				// Prompt user to confirm download
				sap.m.MessageBox.show(
					"Do you want to download the data?",
					sap.m.MessageBox.Icon.QUESTION,
					"Confirmation",
					[sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					function (oAction) {
						// If user confirms, export data to Excel
						if (oAction === sap.m.MessageBox.Action.YES) {
							var workBook = XLSX.utils.book_new();
							var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

							// Specify column types
							workSheet["!cols"] = [
								{ wch: 10 }, // Payout_ID: Set width of the column
								{ wch: 15 }, // Company
								{ wch: 15 }, // Cost_Center
								{ wch: 15 }, // Description
								{ wch: 70 }, // Description
							];
			
							// Set cell types (optional, but recommended)
							workSheet["!merges"] = [];

							XLSX.utils.book_append_sheet(workBook, workSheet, "Audit Logs");
							var sFilename = "Audit Logs.xlsx";
							XLSX.writeFile(workBook, sFilename);
						}
					}
				);

			} else {
				MessageBox.error("Please select the Created Date")
			}
		},

    });
});